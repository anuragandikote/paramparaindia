import { NextRequest } from "next/server";
import { z } from "zod";
import { StockMovementType, StockReferenceType } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppError, handleApiError } from "@/lib/error-handler";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { recordStockIn, recordStockOut, writeAuditLog } from "@/lib/inventory/ledger";

const consumptionSchema = z.object({
  componentItemId: z.string().min(1),
  quantityConsumed: z.number().positive(),
});

const assemblySchema = z.object({
  orderNumber: z.string().trim().min(1, "Order number is required"),
  finishedItemId: z.string().min(1, "Finished item is required"),
  quantityPlanned: z.number().int().min(1),
  assemblyDate: z.string().min(1, "Assembly date is required"),
  laborCost: z.number().min(0).default(0),
  overheadCost: z.number().min(0).default(0),
  notes: z.string().trim().optional().nullable(),
  completeImmediately: z.boolean().default(true),
  consumptions: z.array(consumptionSchema).optional(),
});

export async function GET() {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const [orders, latest] = await Promise.all([
      prisma.assemblyOrder.findMany({
        include: {
          finishedItem: {
            select: {
              id: true,
              sku: true,
              name: true,
              linkedModel: true,
              unit: true,
              balance: true,
            },
          },
          createdBy: { select: { name: true, email: true } },
          consumptions: {
            include: {
              componentItem: { select: { id: true, sku: true, name: true, unit: true } },
            },
          },
        },
        orderBy: [{ assemblyDate: "desc" }, { createdAt: "desc" }],
        take: 50,
      }),
      prisma.assemblyOrder.findFirst({
        orderBy: { createdAt: "desc" },
        select: { orderNumber: true },
      }),
    ]);

    return SuccessResponse({
      data: {
        orders,
        lastOrderNumber: latest?.orderNumber || null,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const json = await request.json();
    const parsed = assemblySchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid assembly order payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;

    const result = await prisma.$transaction(async (tx) => {
      const activeBomLines = await tx.bomLine.findMany({
        where: { parentItemId: d.finishedItemId, isActive: true },
      });
      const bomVersion = activeBomLines[0]?.version || 1;

      // Determine components to consume: explicit list or active BOM * quantityPlanned
      let componentsToConsume = d.consumptions;
      if (!componentsToConsume || componentsToConsume.length === 0) {
        const mandatoryLines = activeBomLines.filter((b) => !b.isOptional);
        if (mandatoryLines.length === 0 && activeBomLines.length === 0 && d.completeImmediately) {
          throw new AppError(
            "No active BOM defined for this product and no components specified",
            400
          );
        }
        componentsToConsume = activeBomLines
          .filter((b) => !b.isOptional)
          .map((b) => ({
            componentItemId: b.componentItemId,
            quantityConsumed:
              Number(b.quantityRequired) *
              d.quantityPlanned *
              (1 + Number(b.wastagePercent) / 100),
          }));
      }

      const order = await tx.assemblyOrder.create({
        data: {
          orderNumber: d.orderNumber,
          finishedItemId: d.finishedItemId,
          bomVersion,
          quantityPlanned: d.quantityPlanned,
          quantityCompleted: d.completeImmediately ? d.quantityPlanned : 0,
          status: d.completeImmediately ? "COMPLETED" : "DRAFT",
          assemblyDate: d.assemblyDate,
          laborCost: d.laborCost,
          overheadCost: d.overheadCost,
          notes: d.notes || null,
          createdById: session.user.id,
        },
      });

      if (!d.completeImmediately) {
        for (const c of componentsToConsume) {
          await tx.assemblyConsumption.create({
            data: {
              assemblyOrderId: order.id,
              componentItemId: c.componentItemId,
              quantityConsumed: c.quantityConsumed,
              unitCostSnapshot: 0,
              totalCost: 0,
            },
          });
        }
        return order;
      }

      let totalComponentCost = 0;
      for (const c of componentsToConsume) {
        const out = await recordStockOut(tx, {
          itemId: c.componentItemId,
          quantity: c.quantityConsumed,
          movementType: StockMovementType.ASSEMBLY_CONSUME,
          referenceType: StockReferenceType.ASSEMBLY_ORDER,
          referenceId: order.id,
          userId: session.user.id,
          notes: `Assembly ${order.orderNumber}`,
          allowNegative: false,
        });
        totalComponentCost += out.totalCost;

        await tx.assemblyConsumption.create({
          data: {
            assemblyOrderId: order.id,
            componentItemId: c.componentItemId,
            quantityConsumed: c.quantityConsumed,
            unitCostSnapshot: out.unitCost,
            totalCost: Number(out.totalCost.toFixed(2)),
          },
        });
      }

      const totalManufacturingCost = totalComponentCost + d.laborCost + d.overheadCost;
      const unitCost = totalManufacturingCost / d.quantityPlanned;

      await recordStockIn(tx, {
        itemId: d.finishedItemId,
        quantity: d.quantityPlanned,
        unitCost,
        movementType: StockMovementType.ASSEMBLY_OUTPUT,
        referenceType: StockReferenceType.ASSEMBLY_ORDER,
        referenceId: order.id,
        userId: session.user.id,
        notes: `Assembly ${order.orderNumber}`,
      });

      const updatedOrder = await tx.assemblyOrder.update({
        where: { id: order.id },
        data: {
          totalComponentCost: Number(totalComponentCost.toFixed(2)),
          totalManufacturingCost: Number(totalManufacturingCost.toFixed(2)),
          totalUnitCost: Number(unitCost.toFixed(4)),
        },
        include: {
          finishedItem: {
            select: { id: true, sku: true, name: true, linkedModel: true, unit: true },
          },
          createdBy: { select: { name: true, email: true } },
          consumptions: {
            include: {
              componentItem: { select: { id: true, sku: true, name: true, unit: true } },
            },
          },
        },
      });

      await writeAuditLog(tx, {
        userId: session.user.id,
        action: "ASSEMBLY_ORDER_COMPLETE",
        entity: "AssemblyOrder",
        entityId: order.id,
        newData: {
          orderNumber: order.orderNumber,
          finishedItemId: d.finishedItemId,
          quantityCompleted: d.quantityPlanned,
          totalUnitCost: Number(unitCost.toFixed(4)),
        },
      });

      return updatedOrder;
    });

    return SuccessResponse({ data: result, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
