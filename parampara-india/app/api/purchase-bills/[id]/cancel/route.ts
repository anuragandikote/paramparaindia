import { NextRequest } from "next/server";
import { StockMovementType, StockReferenceType } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppError, handleApiError } from "@/lib/error-handler";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { recordStockOut, writeAuditLog } from "@/lib/inventory/ledger";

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

    const cancelled = await prisma.$transaction(async (tx) => {
      const bill = await tx.purchaseBill.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!bill) {
        throw new AppError("Purchase bill not found", 404);
      }
      if (bill.status === "CANCELLED") {
        throw new AppError("Purchase bill is already cancelled", 409);
      }
      if (Number(bill.paidAmount) > 0) {
        throw new AppError(
          "Cannot cancel a purchase bill that has allocated payments",
          409
        );
      }

      if (bill.status === "POSTED") {
        const origMovements = await tx.stockMovement.findMany({
          where: {
            referenceType: StockReferenceType.PURCHASE_BILL,
            referenceId: bill.id,
          },
        });

        for (const mov of origMovements) {
          const reversal = await recordStockOut(tx, {
            itemId: mov.itemId,
            quantity: Number(mov.quantityDelta),
            movementType: StockMovementType.ADJUSTMENT_OUT,
            referenceType: StockReferenceType.PURCHASE_BILL,
            referenceId: bill.id,
            userId: session.user.id,
            notes: `Reversal of cancelled bill ${bill.supplierInvoiceNumber}`,
            allowNegative: true,
          });

          await tx.stockMovement.update({
            where: { id: reversal.movement.id },
            data: { reversedMovementId: mov.id },
          });
        }
      }

      const updated = await tx.purchaseBill.update({
        where: { id: bill.id },
        data: {
          status: "CANCELLED",
          outstandingAmount: 0,
        },
      });

      await writeAuditLog(tx, {
        userId: session.user.id,
        action: "PURCHASE_BILL_CANCEL",
        entity: "PurchaseBill",
        entityId: bill.id,
        oldData: { status: bill.status, billTotal: Number(bill.billTotal) },
        newData: { status: "CANCELLED" },
      });

      return updated;
    });

    return SuccessResponse({ data: cancelled });
  } catch (error) {
    return handleApiError(error);
  }
}
