import { NextRequest } from "next/server";
import { z } from "zod";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

const updateVendorSchema = z.object({
  name: z.string().trim().min(1).optional(),
  contactPerson: z.string().trim().optional().nullable(),
  phone: z.string().trim().optional().nullable(),
  email: z.string().trim().email().optional().or(z.literal("")).nullable(),
  gstin: z.string().trim().optional().nullable(),
  address: z.string().trim().optional().nullable(),
  city: z.string().trim().optional().nullable(),
  state: z.string().trim().optional(),
  pincode: z.string().trim().optional().nullable(),
  paymentTerms: z.string().trim().optional().nullable(),
  notes: z.string().trim().optional().nullable(),
  isActive: z.boolean().optional(),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { id } = await params;
    const vendor = await prisma.vendor.findUnique({
      where: { id },
      include: {
        purchaseBills: {
          include: {
            items: {
              include: {
                item: { select: { id: true, sku: true, name: true, unit: true } },
              },
            },
          },
          orderBy: [{ invoiceDate: "desc" }, { createdAt: "desc" }],
        },
        payments: {
          include: {
            allocations: {
              include: {
                purchaseBill: {
                  select: { id: true, supplierInvoiceNumber: true, invoiceDate: true },
                },
              },
            },
          },
          orderBy: [{ paymentDate: "desc" }, { createdAt: "desc" }],
        },
        goodsReceipts: {
          orderBy: { receivedDate: "desc" },
          take: 20,
        },
      },
    });

    if (!vendor) {
      return ErrorResponse({ message: "Vendor not found", status: 404 });
    }

    const postedBills = vendor.purchaseBills.filter(
      (b) => b.status !== "DRAFT" && b.status !== "CANCELLED"
    );
    const totalPurchaseValue = postedBills.reduce(
      (s, b) => s + Number(b.billTotal),
      0
    );
    const totalAmountPaid = vendor.payments.reduce(
      (s, p) => s + Number(p.amount),
      0
    );
    const outstandingPayable = postedBills.reduce(
      (s, b) => s + Number(b.outstandingAmount),
      0
    );
    const unallocatedAdvance = vendor.payments.reduce(
      (s, p) => s + Number(p.unallocatedAmount),
      0
    );

    return SuccessResponse({
      data: {
        ...vendor,
        summary: {
          totalPurchaseValue,
          totalAmountPaid,
          outstandingPayable,
          unallocatedAdvance,
        },
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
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
    const parsed = updateVendorSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid vendor update payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const updated = await prisma.vendor.update({
      where: { id },
      data: {
        ...(d.name !== undefined && { name: d.name }),
        ...(d.contactPerson !== undefined && { contactPerson: d.contactPerson || null }),
        ...(d.phone !== undefined && { phone: d.phone || null }),
        ...(d.email !== undefined && { email: d.email || null }),
        ...(d.gstin !== undefined && { gstin: d.gstin || null }),
        ...(d.address !== undefined && { address: d.address || null }),
        ...(d.city !== undefined && { city: d.city || null }),
        ...(d.state !== undefined && { state: d.state }),
        ...(d.pincode !== undefined && { pincode: d.pincode || null }),
        ...(d.paymentTerms !== undefined && { paymentTerms: d.paymentTerms || null }),
        ...(d.notes !== undefined && { notes: d.notes || null }),
        ...(d.isActive !== undefined && { isActive: d.isActive }),
      },
    });

    return SuccessResponse({ data: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { id } = await params;
    const [receiptCount, billCount, paymentCount] = await Promise.all([
      prisma.goodsReceipt.count({ where: { vendorId: id } }),
      prisma.purchaseBill.count({ where: { vendorId: id } }),
      prisma.vendorPayment.count({ where: { vendorId: id } }),
    ]);

    if (receiptCount + billCount + paymentCount > 0) {
      const deactivated = await prisma.vendor.update({
        where: { id },
        data: { isActive: false },
      });
      return SuccessResponse({ data: { deactivated: true, vendor: deactivated } });
    }

    await prisma.vendor.delete({ where: { id } });
    return SuccessResponse({ data: { deleted: true } });
  } catch (error) {
    return handleApiError(error);
  }
}
