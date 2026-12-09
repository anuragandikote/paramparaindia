import { NextRequest } from "next/server";
import { z } from "zod";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

const vendorSchema = z.object({
  name: z.string().trim().min(1, "Vendor name is required"),
  contactPerson: z.string().trim().optional().nullable(),
  phone: z.string().trim().optional().nullable(),
  email: z.string().trim().email("Invalid email").optional().or(z.literal("")).nullable(),
  gstin: z.string().trim().optional().nullable(),
  address: z.string().trim().optional().nullable(),
  city: z.string().trim().optional().nullable(),
  state: z.string().trim().default("Karnataka"),
  pincode: z.string().trim().optional().nullable(),
  paymentTerms: z.string().trim().optional().nullable(),
  notes: z.string().trim().optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();
    const statusParam = searchParams.get("status") || "active";
    const includeInactive = searchParams.get("includeInactive") === "true";
    const withOutstanding = searchParams.get("withOutstanding") === "true";

    const activeFilter =
      statusParam === "all" || includeInactive
        ? {}
        : statusParam === "inactive"
          ? { isActive: false }
          : { isActive: true };

    const where = {
      ...activeFilter,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" as const } },
              { contactPerson: { contains: search, mode: "insensitive" as const } },
              { phone: { contains: search, mode: "insensitive" as const } },
              { email: { contains: search, mode: "insensitive" as const } },
              { city: { contains: search, mode: "insensitive" as const } },
              { gstin: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const vendors = await prisma.vendor.findMany({
      where,
      include: {
        purchaseBills: {
          where: { status: { notIn: ["DRAFT", "CANCELLED"] } },
          select: { billTotal: true, paidAmount: true, outstandingAmount: true },
        },
        payments: {
          select: { amount: true, unallocatedAmount: true },
        },
        goodsReceipts: {
          where: { status: "POSTED" },
          select: { totalAmount: true },
        },
      },
      orderBy: { name: "asc" },
    });

    let data = vendors.map((v) => {
      const billsTotal = v.purchaseBills.reduce((s, b) => s + Number(b.billTotal), 0);
      const receiptsTotal = v.goodsReceipts.reduce((s, r) => s + Number(r.totalAmount), 0);
      const totalPurchaseValue = billsTotal + receiptsTotal;
      const totalAmountPaid = v.payments.reduce((s, p) => s + Number(p.amount), 0);
      const outstandingPayable = v.purchaseBills.reduce(
        (s, b) => s + Number(b.outstandingAmount),
        0
      );
      const unallocatedAdvance = v.payments.reduce(
        (s, p) => s + Number(p.unallocatedAmount),
        0
      );

      return {
        id: v.id,
        name: v.name,
        contactPerson: v.contactPerson,
        phone: v.phone,
        email: v.email,
        gstin: v.gstin,
        address: v.address,
        city: v.city,
        state: v.state,
        pincode: v.pincode,
        paymentTerms: v.paymentTerms,
        notes: v.notes,
        isActive: v.isActive,
        createdAt: v.createdAt,
        billsCount: v.purchaseBills.length,
        receiptsCount: v.goodsReceipts.length,
        totalPurchaseValue,
        totalAmountPaid,
        outstandingPayable,
        unallocatedAdvance,
        totalSpend: totalPurchaseValue,
      };
    });

    if (withOutstanding) {
      data = data.filter((v) => v.outstandingPayable > 0);
    }

    return SuccessResponse({ data });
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
    const parsed = vendorSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid vendor payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const vendor = await prisma.vendor.create({
      data: {
        name: d.name,
        contactPerson: d.contactPerson || null,
        phone: d.phone || null,
        email: d.email || null,
        gstin: d.gstin || null,
        address: d.address || null,
        city: d.city || null,
        state: d.state || "Karnataka",
        pincode: d.pincode || null,
        paymentTerms: d.paymentTerms || null,
        notes: d.notes || null,
        isActive: d.isActive,
      },
    });

    return SuccessResponse({ data: vendor, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
