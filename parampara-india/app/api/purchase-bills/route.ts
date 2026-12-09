import { NextRequest } from "next/server";
import { z } from "zod";
import { PurchaseBillStatus, StockMovementType, StockReferenceType } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";
import { calculatePurchaseBill } from "@/lib/procurement/calculations";
import { recordStockIn, writeAuditLog } from "@/lib/inventory/ledger";

const billLineSchema = z.object({
  itemId: z.string().min(1, "Item is required"),
  description: z.string().trim().optional().nullable(),
  quantity: z.number().positive("Quantity must be greater than 0"),
  unitPrice: z.number().min(0, "Unit price cannot be negative"),
  discountAmount: z.number().min(0).default(0),
  gstRate: z.number().min(0).max(100).default(18),
});

const purchaseBillSchema = z.object({
  vendorId: z.string().min(1, "Vendor is required"),
  supplierInvoiceNumber: z.string().trim().min(1, "Supplier invoice number is required"),
  invoiceDate: z.string().min(1, "Invoice date is required"),
  dueDate: z.string().optional().nullable(),
  freightAndAdditionalCosts: z.number().min(0).default(0),
  notes: z.string().trim().optional().nullable(),
  postImmediately: z.boolean().default(false),
  items: z.array(billLineSchema).min(1, "At least one line item is required"),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get("vendorId") || undefined;
    const status = searchParams.get("status") as PurchaseBillStatus | null;
    const search = searchParams.get("search")?.trim();

    const where = {
      ...(vendorId ? { vendorId } : {}),
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { supplierInvoiceNumber: { contains: search, mode: "insensitive" as const } },
              { vendor: { name: { contains: search, mode: "insensitive" as const } } },
            ],
          }
        : {}),
    };

    const bills = await prisma.purchaseBill.findMany({
      where,
      include: {
        vendor: { select: { id: true, name: true, gstin: true } },
        items: {
          include: {
            item: { select: { id: true, sku: true, name: true, unit: true } },
          },
        },
      },
      orderBy: [{ invoiceDate: "desc" }, { createdAt: "desc" }],
      take: 100,
    });

    return SuccessResponse({ data: bills });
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
    const parsed = purchaseBillSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid purchase bill payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const calc = calculatePurchaseBill(d.items, d.freightAndAdditionalCosts);

    const created = await prisma.$transaction(async (tx) => {
      const bill = await tx.purchaseBill.create({
        data: {
          vendorId: d.vendorId,
          supplierInvoiceNumber: d.supplierInvoiceNumber,
          invoiceDate: d.invoiceDate,
          dueDate: d.dueDate || null,
          subtotalExclGst: calc.subtotalExclGst,
          discountTotal: calc.discountTotal,
          gstAmount: calc.gstAmount,
          freightAndAdditionalCosts: calc.freightAndAdditionalCosts,
          billTotal: calc.billTotal,
          paidAmount: 0,
          outstandingAmount: d.postImmediately ? calc.billTotal : 0,
          status: d.postImmediately ? "POSTED" : "DRAFT",
          notes: d.notes || null,
          createdById: session.user.id,
          items: {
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

      if (d.postImmediately) {
        for (const line of calc.items) {
          await recordStockIn(tx, {
            itemId: line.itemId,
            quantity: line.quantity,
            unitCost: line.landedUnitCost,
            movementType: StockMovementType.PURCHASE_RECEIPT,
            referenceType: StockReferenceType.PURCHASE_BILL,
            referenceId: bill.id,
            userId: session.user.id,
            notes: `Purchase Bill ${bill.supplierInvoiceNumber}`,
          });
        }

        await writeAuditLog(tx, {
          userId: session.user.id,
          action: "PURCHASE_BILL_POST",
          entity: "PurchaseBill",
          entityId: bill.id,
          newData: {
            supplierInvoiceNumber: bill.supplierInvoiceNumber,
            vendorId: bill.vendorId,
            billTotal: Number(bill.billTotal),
          },
        });
      }

      return bill;
    });

    return SuccessResponse({ data: created, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
