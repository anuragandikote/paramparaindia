import { NextRequest } from "next/server";
import { z } from "zod";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { AppError, handleApiError } from "@/lib/error-handler";
import { syncInvoiceStock } from "@/lib/inventory/invoice-sync";

const invoiceSchema = z.object({
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  invoiceDate: z.string().min(1, "Issue date is required"),
  dueDate: z.string().min(1, "Due date is required"),
  billTo: z.object({
    name: z.string().default(""),
    address: z.string().default(""),
    email: z.string().default(""),
    phone: z.string().default(""),
    gstNumber: z.string().default(""),
    pincode: z.string().default(""),
    city: z.string().default(""),
    state: z.string().default("Karnataka"),
  }),
  lineItems: z
    .array(
      z.object({
        description: z.string().default(""),
        model: z.string().default(""),
        quantity: z.number().int().min(1),
        rate: z.number().min(0),
        inventoryItemId: z.string().optional().nullable(),
      })
    )
    .min(1, "At least one line item is required"),
  notes: z.string().default(""),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "15", 10)));
    const search = searchParams.get("search")?.trim() || undefined;

    const where = search
      ? {
          OR: [
            { invoiceNumber: { contains: search, mode: "insensitive" as const } },
            { billToName: { contains: search, mode: "insensitive" as const } },
            { billToPhone: { contains: search, mode: "insensitive" as const } },
            { billToCity: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [invoices, total, latest] = await Promise.all([
      prisma.invoice.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.invoice.count({ where }),
      prisma.invoice.findFirst({
        orderBy: { createdAt: "desc" },
        select: { invoiceNumber: true },
      }),
    ]);

    return SuccessResponse({
      data: {
        invoices,
        page,
        limit,
        total,
        lastInvoiceNumber: latest?.invoiceNumber || null,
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
    const parsed = invoiceSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid invoice payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const data = parsed.data;
    const isKarnataka =
      (data.billTo.state || "Karnataka").trim().toLowerCase() === "karnataka";

    let totalAmount = 0;
    const resolvedItems = data.lineItems.map((item) => {
      const lineTotal = item.quantity * item.rate;
      const taxableValue = lineTotal / 1.05;
      const gstAmount = lineTotal - taxableValue;
      totalAmount += lineTotal;
      return {
        description: item.description,
        model: item.model,
        quantity: item.quantity,
        rate: item.rate,
        taxableValue,
        gstAmount,
        lineTotal,
        inventoryItemId: item.inventoryItemId || null,
      };
    });

    const totalTax = totalAmount - totalAmount / 1.05;
    const subtotalExclGst = totalAmount - totalTax;
    const cgst = isKarnataka ? totalTax / 2 : 0;
    const sgst = isKarnataka ? totalTax / 2 : 0;
    const igst = isKarnataka ? 0 : totalTax;

    const { saved, warnings, isEdit } = await prisma.$transaction(async (tx) => {
      const existing = await tx.invoice.findUnique({
        where: { invoiceNumber: data.invoiceNumber },
        select: { id: true, status: true, stockDeducted: true },
      });

      if (existing?.status === "CANCELLED") {
        throw new AppError("Cancelled invoices cannot be edited", 409);
      }

      const baseInvoiceData = {
        invoiceDate: data.invoiceDate,
        dueDate: data.dueDate,
        billToName: data.billTo.name || "Customer",
        billToAddress: data.billTo.address || null,
        billToEmail: data.billTo.email || null,
        billToPhone: data.billTo.phone || null,
        billToGst: data.billTo.gstNumber || null,
        billToPincode: data.billTo.pincode || null,
        billToCity: data.billTo.city || null,
        billToState: data.billTo.state || "Karnataka",
        isKarnataka,
        subtotalExclGst,
        cgst,
        sgst,
        igst,
        totalAmount,
        notes: data.notes || null,
      };

      const invoiceRecord = existing
        ? await tx.invoice.update({
            where: { id: existing.id },
            data: baseInvoiceData,
            select: { id: true, invoiceNumber: true },
          })
        : await tx.invoice.create({
            data: {
              ...baseInvoiceData,
              userId: session.user.id,
              invoiceNumber: data.invoiceNumber,
            },
            select: { id: true, invoiceNumber: true },
          });

      const sync = await syncInvoiceStock(tx, {
        invoiceId: invoiceRecord.id,
        invoiceNumber: invoiceRecord.invoiceNumber,
        userId: session.user.id,
        lineItems: resolvedItems,
        isEdit: Boolean(existing),
        wasStockDeducted: existing?.stockDeducted ?? false,
      });

      const updated = await tx.invoice.update({
        where: { id: invoiceRecord.id },
        data: {
          stockDeducted: sync.stockDeducted,
          items: {
            deleteMany: {},
            create: sync.enrichedItems,
          },
        },
        include: { items: true },
      });

      return { saved: updated, warnings: sync.warnings, isEdit: Boolean(existing) };
    });

    return SuccessResponse({
      data: { ...saved, stockWarnings: warnings },
      status: isEdit ? 200 : 201,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
