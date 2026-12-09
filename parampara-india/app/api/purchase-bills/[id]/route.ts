import { NextRequest } from "next/server";
import { z } from "zod";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppError, handleApiError } from "@/lib/error-handler";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { calculatePurchaseBill } from "@/lib/procurement/calculations";

const billLineSchema = z.object({
  itemId: z.string().min(1),
  description: z.string().trim().optional().nullable(),
  quantity: z.number().positive(),
  unitPrice: z.number().min(0),
  discountAmount: z.number().min(0).default(0),
  gstRate: z.number().min(0).max(100).default(18),
});

const patchBillSchema = z.object({
  vendorId: z.string().min(1).optional(),
  supplierInvoiceNumber: z.string().trim().min(1).optional(),
  invoiceDate: z.string().min(1).optional(),
  dueDate: z.string().optional().nullable(),
  freightAndAdditionalCosts: z.number().min(0).optional(),
  notes: z.string().trim().optional().nullable(),
  items: z.array(billLineSchema).min(1).optional(),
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
    const bill = await prisma.purchaseBill.findUnique({
      where: { id },
      include: {
        vendor: true,
        items: {
          include: {
            item: { select: { id: true, sku: true, name: true, unit: true } },
          },
        },
        allocations: {
          include: { vendorPayment: true },
        },
      },
    });

    if (!bill) {
      return ErrorResponse({ message: "Purchase bill not found", status: 404 });
    }

    return SuccessResponse({ data: bill });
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
    const existing = await prisma.purchaseBill.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existing) {
      return ErrorResponse({ message: "Purchase bill not found", status: 404 });
    }
    if (existing.status !== "DRAFT") {
      throw new AppError(
        "Posted or cancelled purchase bills cannot be edited; use cancellation/reversal instead.",
        409
      );
    }

    const json = await request.json();
    const parsed = patchBillSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid purchase bill update payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const nextLines =
      d.items ??
      existing.items.map((it) => ({
        itemId: it.itemId,
        description: it.description,
        quantity: Number(it.quantity),
        unitPrice: Number(it.unitPrice),
        discountAmount: Number(it.discountAmount),
        gstRate: Number(it.gstRate),
      }));

    const freight =
      d.freightAndAdditionalCosts ?? Number(existing.freightAndAdditionalCosts);
    const calc = calculatePurchaseBill(nextLines, freight);

    const updated = await prisma.purchaseBill.update({
      where: { id },
      data: {
        ...(d.vendorId !== undefined && { vendorId: d.vendorId }),
        ...(d.supplierInvoiceNumber !== undefined && {
          supplierInvoiceNumber: d.supplierInvoiceNumber,
        }),
        ...(d.invoiceDate !== undefined && { invoiceDate: d.invoiceDate }),
        ...(d.dueDate !== undefined && { dueDate: d.dueDate || null }),
        ...(d.notes !== undefined && { notes: d.notes || null }),
        subtotalExclGst: calc.subtotalExclGst,
        discountTotal: calc.discountTotal,
        gstAmount: calc.gstAmount,
        freightAndAdditionalCosts: calc.freightAndAdditionalCosts,
        billTotal: calc.billTotal,
        items: {
          deleteMany: {},
          create: calc.items.map((it) => ({
            itemId: it.itemId,
            description: it.description,
            quantity: it.quantity,
            unitPrice: it.unitPrice,
            discountAmount: it.discountAmount,
            gstRate: it.gstRate,
            gstAmount: it.gstAmount,
            landedUnitCost: it.landedUnitCost,
            lineTotal: it.lineTotal,
          })),
        },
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
    const existing = await prisma.purchaseBill.findUnique({
      where: { id },
      select: { status: true },
    });
    if (!existing) {
      return ErrorResponse({ message: "Purchase bill not found", status: 404 });
    }
    if (existing.status !== "DRAFT") {
      throw new AppError(
        "Only DRAFT purchase bills can be deleted; cancel posted bills instead.",
        409
      );
    }

    await prisma.purchaseBill.delete({ where: { id } });
    return SuccessResponse({ data: { deleted: true } });
  } catch (error) {
    return handleApiError(error);
  }
}
