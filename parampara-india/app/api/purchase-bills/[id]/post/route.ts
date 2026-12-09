import { NextRequest } from "next/server";
import { StockMovementType, StockReferenceType } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppError, handleApiError } from "@/lib/error-handler";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { recordStockIn, writeAuditLog } from "@/lib/inventory/ledger";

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

    const posted = await prisma.$transaction(async (tx) => {
      const bill = await tx.purchaseBill.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!bill) {
        throw new AppError("Purchase bill not found", 404);
      }
      if (bill.status !== "DRAFT") {
        throw new AppError(`Purchase bill is already ${bill.status}`, 409);
      }

      for (const line of bill.items) {
        await recordStockIn(tx, {
          itemId: line.itemId,
          quantity: Number(line.quantity),
          unitCost: Number(line.landedUnitCost),
          movementType: StockMovementType.PURCHASE_RECEIPT,
          referenceType: StockReferenceType.PURCHASE_BILL,
          referenceId: bill.id,
          userId: session.user.id,
          notes: `Purchase Bill ${bill.supplierInvoiceNumber}`,
        });
      }

      const updated = await tx.purchaseBill.update({
        where: { id: bill.id },
        data: {
          status: "POSTED",
          outstandingAmount: bill.billTotal,
        },
        include: {
          vendor: { select: { id: true, name: true } },
          items: {
            include: {
              item: { select: { id: true, sku: true, name: true, unit: true } },
            },
          },
        },
      });

      await writeAuditLog(tx, {
        userId: session.user.id,
        action: "PURCHASE_BILL_POST",
        entity: "PurchaseBill",
        entityId: bill.id,
        newData: {
          supplierInvoiceNumber: bill.supplierInvoiceNumber,
          billTotal: Number(bill.billTotal),
        },
      });

      return updated;
    });

    return SuccessResponse({ data: posted });
  } catch (error) {
    return handleApiError(error);
  }
}
