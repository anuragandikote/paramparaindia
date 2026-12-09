import { NextRequest } from "next/server";
import { StockMovementType, StockReferenceType } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppError, handleApiError } from "@/lib/error-handler";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { recordStockIn, recordStockOut, writeAuditLog } from "@/lib/inventory/ledger";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { id } = await params;

    const completed = await prisma.$transaction(async (tx) => {
      const order = await tx.assemblyOrder.findUnique({
        where: { id },
        include: { consumptions: true },
      });

      if (!order) {
        throw new AppError("Assembly order not found", 404);
      }
      if (order.status !== "DRAFT") {
        throw new AppError(`Assembly order is already ${order.status}`, 409);
      }
      if (order.consumptions.length === 0) {
        throw new AppError("Assembly order has no component consumptions", 400);
      }

      let totalComponentCost = 0;
      for (const c of order.consumptions) {
        const out = await recordStockOut(tx, {
          itemId: c.componentItemId,
          quantity: Number(c.quantityConsumed),
          movementType: StockMovementType.ASSEMBLY_CONSUME,
          referenceType: StockReferenceType.ASSEMBLY_ORDER,
          referenceId: order.id,
          userId: session.user.id,
          notes: `Assembly ${order.orderNumber}`,
          allowNegative: false,
        });
        totalComponentCost += out.totalCost;

        await tx.assemblyConsumption.update({
          where: { id: c.id },
          data: {
            unitCostSnapshot: out.unitCost,
            totalCost: Number(out.totalCost.toFixed(2)),
          },
        });
      }

      const totalManufacturingCost =
        totalComponentCost + Number(order.laborCost) + Number(order.overheadCost);
      const unitCost = totalManufacturingCost / order.quantityPlanned;

      await recordStockIn(tx, {
        itemId: order.finishedItemId,
        quantity: order.quantityPlanned,
        unitCost,
        movementType: StockMovementType.ASSEMBLY_OUTPUT,
        referenceType: StockReferenceType.ASSEMBLY_ORDER,
        referenceId: order.id,
        userId: session.user.id,
        notes: `Assembly ${order.orderNumber}`,
      });

      const updated = await tx.assemblyOrder.update({
        where: { id: order.id },
        data: {
          status: "COMPLETED",
          quantityCompleted: order.quantityPlanned,
          totalComponentCost: Number(totalComponentCost.toFixed(2)),
          totalManufacturingCost: Number(totalManufacturingCost.toFixed(2)),
          totalUnitCost: Number(unitCost.toFixed(4)),
        },
      });

      await writeAuditLog(tx, {
        userId: session.user.id,
        action: "ASSEMBLY_ORDER_COMPLETE",
        entity: "AssemblyOrder",
        entityId: order.id,
        newData: {
          orderNumber: order.orderNumber,
          quantityCompleted: order.quantityPlanned,
          totalUnitCost: Number(unitCost.toFixed(4)),
        },
      });

      return updated;
    });

    return SuccessResponse({ data: completed });
  } catch (error) {
    return handleApiError(error);
  }
}
