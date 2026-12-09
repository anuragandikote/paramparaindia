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

    const reversed = await prisma.$transaction(async (tx) => {
      const order = await tx.assemblyOrder.findUnique({
        where: { id },
        include: { consumptions: true },
      });

      if (!order) {
        throw new AppError("Assembly order not found", 404);
      }
      if (order.status !== "COMPLETED") {
        throw new AppError(
          `Only COMPLETED assembly orders can be reversed (current: ${order.status})`,
          409
        );
      }

      // Deduct the assembled finished stoves (fails if already sold)
      if (order.quantityCompleted > 0) {
        await recordStockOut(tx, {
          itemId: order.finishedItemId,
          quantity: order.quantityCompleted,
          movementType: StockMovementType.ADJUSTMENT_OUT,
          referenceType: StockReferenceType.ASSEMBLY_ORDER,
          referenceId: order.id,
          userId: session.user.id,
          notes: `Reversal of assembly ${order.orderNumber}`,
          allowNegative: false,
        });
      }

      // Return consumed components at their historical snapshot cost
      for (const c of order.consumptions) {
        await recordStockIn(tx, {
          itemId: c.componentItemId,
          quantity: Number(c.quantityConsumed),
          unitCost: Number(c.unitCostSnapshot),
          movementType: StockMovementType.ADJUSTMENT_IN,
          referenceType: StockReferenceType.ASSEMBLY_ORDER,
          referenceId: order.id,
          userId: session.user.id,
          notes: `Component return from reversed assembly ${order.orderNumber}`,
        });
      }

      const updated = await tx.assemblyOrder.update({
        where: { id: order.id },
        data: { status: "CANCELLED" },
      });

      await writeAuditLog(tx, {
        userId: session.user.id,
        action: "ASSEMBLY_ORDER_REVERSE",
        entity: "AssemblyOrder",
        entityId: order.id,
        oldData: {
          orderNumber: order.orderNumber,
          quantityCompleted: order.quantityCompleted,
          totalManufacturingCost: Number(order.totalManufacturingCost),
        },
        newData: { status: "CANCELLED" },
      });

      return updated;
    });

    return SuccessResponse({ data: reversed });
  } catch (error) {
    return handleApiError(error);
  }
}
