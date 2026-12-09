import { NextRequest } from "next/server";
import { z } from "zod";
import { PaymentMethod } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppError, handleApiError } from "@/lib/error-handler";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { writeAuditLog } from "@/lib/inventory/ledger";

const allocationSchema = z.object({
  purchaseBillId: z.string().min(1),
  allocatedAmount: z.number().positive(),
});

const vendorPaymentSchema = z.object({
  vendorId: z.string().min(1, "Vendor is required"),
  paymentDate: z.string().min(1, "Payment date is required"),
  amount: z.number().positive("Payment amount must be greater than 0"),
  paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.BANK_TRANSFER),
  referenceNumber: z.string().trim().optional().nullable(),
  notes: z.string().trim().optional().nullable(),
  allocations: z.array(allocationSchema).default([]),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get("vendorId") || undefined;

    const payments = await prisma.vendorPayment.findMany({
      where: vendorId ? { vendorId } : {},
      include: {
        vendor: { select: { id: true, name: true } },
        createdBy: { select: { name: true, email: true } },
        allocations: {
          include: {
            purchaseBill: {
              select: { id: true, supplierInvoiceNumber: true, invoiceDate: true },
            },
          },
        },
      },
      orderBy: [{ paymentDate: "desc" }, { createdAt: "desc" }],
      take: 150,
    });

    return SuccessResponse({ data: payments });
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
    const parsed = vendorPaymentSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid vendor payment payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;

    // Prevent duplicate bill IDs in a single payment's allocations
    const billIds = d.allocations.map((a) => a.purchaseBillId);
    if (new Set(billIds).size !== billIds.length) {
      throw new AppError("Duplicate purchase bill in allocations", 400);
    }

    const totalAllocated = d.allocations.reduce((s, a) => s + a.allocatedAmount, 0);
    if (totalAllocated > d.amount + 0.001) {
      throw new AppError("Allocated amount cannot exceed total payment amount", 400);
    }

    const unallocatedAmount = Math.max(0, Number((d.amount - totalAllocated).toFixed(2)));

    const created = await prisma.$transaction(async (tx) => {
      // Prevent duplicate payment by (vendorId, referenceNumber) when referenceNumber is given
      if (d.referenceNumber) {
        const dupRef = await tx.vendorPayment.findFirst({
          where: {
            vendorId: d.vendorId,
            referenceNumber: d.referenceNumber,
          },
          select: { id: true },
        });
        if (dupRef) {
          throw new AppError(
            `Duplicate payment: reference "${d.referenceNumber}" already recorded for this vendor`,
            409
          );
        }
      }

      const payment = await tx.vendorPayment.create({
        data: {
          vendorId: d.vendorId,
          paymentDate: d.paymentDate,
          amount: Number(d.amount.toFixed(2)),
          unallocatedAmount,
          paymentMethod: d.paymentMethod,
          referenceNumber: d.referenceNumber || null,
          notes: d.notes || null,
          createdById: session.user.id,
        },
      });

      for (const alloc of d.allocations) {
        const bill = await tx.purchaseBill.findUnique({
          where: { id: alloc.purchaseBillId },
        });
        if (!bill) {
          throw new AppError("Allocated purchase bill not found", 404);
        }
        if (bill.vendorId !== d.vendorId) {
          throw new AppError("Purchase bill belongs to a different vendor", 400);
        }
        if (bill.status === "DRAFT" || bill.status === "CANCELLED") {
          throw new AppError(
            `Cannot pay a ${bill.status} purchase bill (${bill.supplierInvoiceNumber})`,
            409
          );
        }

        const outstanding = Number(bill.outstandingAmount);
        if (alloc.allocatedAmount > outstanding + 0.01) {
          throw new AppError(
            `Allocation (₹${alloc.allocatedAmount}) exceeds outstanding (₹${outstanding}) on bill ${bill.supplierInvoiceNumber}`,
            400
          );
        }

        await tx.vendorPaymentAllocation.create({
          data: {
            vendorPaymentId: payment.id,
            purchaseBillId: bill.id,
            allocatedAmount: Number(alloc.allocatedAmount.toFixed(2)),
          },
        });

        const nextPaid = Number((Number(bill.paidAmount) + alloc.allocatedAmount).toFixed(2));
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
      }

      await writeAuditLog(tx, {
        userId: session.user.id,
        action: "VENDOR_PAYMENT_POST",
        entity: "VendorPayment",
        entityId: payment.id,
        newData: {
          vendorId: d.vendorId,
          amount: d.amount,
          unallocatedAmount,
          allocations: d.allocations,
        },
      });

      return payment;
    });

    return SuccessResponse({ data: created, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
