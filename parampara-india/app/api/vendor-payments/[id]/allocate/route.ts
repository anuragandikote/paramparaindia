import { NextRequest } from "next/server";
import { z } from "zod";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppError, handleApiError } from "@/lib/error-handler";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { writeAuditLog } from "@/lib/inventory/ledger";

const allocateSchema = z.object({
  purchaseBillId: z.string().min(1),
  allocatedAmount: z.number().positive(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { id } = await params;
    const json = await request.json();
    const parsed = allocateSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid allocation payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const { purchaseBillId, allocatedAmount } = parsed.data;

    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.vendorPayment.findUnique({ where: { id } });
      if (!payment) {
        throw new AppError("Vendor payment not found", 404);
      }
      const unallocated = Number(payment.unallocatedAmount);
      if (allocatedAmount > unallocated + 0.01) {
        throw new AppError(
          `Allocation (₹${allocatedAmount}) exceeds unallocated advance (₹${unallocated})`,
          400
        );
      }

      const bill = await tx.purchaseBill.findUnique({ where: { id: purchaseBillId } });
      if (!bill) {
        throw new AppError("Purchase bill not found", 404);
      }
      if (bill.vendorId !== payment.vendorId) {
        throw new AppError("Bill belongs to a different vendor", 400);
      }
      if (bill.status === "DRAFT" || bill.status === "CANCELLED") {
        throw new AppError(`Cannot allocate to a ${bill.status} bill`, 409);
      }

      const outstanding = Number(bill.outstandingAmount);
      if (allocatedAmount > outstanding + 0.01) {
        throw new AppError(
          `Allocation (₹${allocatedAmount}) exceeds bill outstanding (₹${outstanding})`,
          400
        );
      }

      const existingAlloc = await tx.vendorPaymentAllocation.findUnique({
        where: {
          vendorPaymentId_purchaseBillId: {
            vendorPaymentId: payment.id,
            purchaseBillId: bill.id,
          },
        },
      });
      if (existingAlloc) {
        throw new AppError("This payment is already allocated to that bill", 409);
      }

      await tx.vendorPaymentAllocation.create({
        data: {
          vendorPaymentId: payment.id,
          purchaseBillId: bill.id,
          allocatedAmount: Number(allocatedAmount.toFixed(2)),
        },
      });

      const nextUnallocated = Math.max(0, Number((unallocated - allocatedAmount).toFixed(2)));
      await tx.vendorPayment.update({
        where: { id: payment.id },
        data: { unallocatedAmount: nextUnallocated },
      });

      const nextPaid = Number((Number(bill.paidAmount) + allocatedAmount).toFixed(2));
      const nextOutstanding = Math.max(
        0,
        Number((Number(bill.billTotal) - nextPaid).toFixed(2))
      );

      await tx.purchaseBill.update({
        where: { id: bill.id },
        data: {
          paidAmount: nextPaid,
          outstandingAmount: nextOutstanding,
          status: nextOutstanding <= 0.009 ? "PAID" : "PARTIALLY_PAID",
        },
      });

      await writeAuditLog(tx, {
        userId: session.user.id,
        action: "VENDOR_ADVANCE_ALLOCATE",
        entity: "VendorPayment",
        entityId: payment.id,
        newData: { purchaseBillId: bill.id, allocatedAmount },
      });

      return { unallocatedAmount: nextUnallocated, billOutstanding: nextOutstanding };
    });

    return SuccessResponse({ data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
