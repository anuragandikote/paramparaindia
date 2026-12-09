import { NextRequest } from "next/server";
import { z } from "zod";
import { StockMovementType, StockReferenceType } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";
import { recordStockIn, writeAuditLog } from "@/lib/inventory/ledger";

const receiptItemSchema = z.object({
  itemId: z.string().min(1, "Item is required"),
  quantity: z.number().positive("Quantity must be greater than 0"),
  unitCostExclGst: z.number().min(0, "Unit cost cannot be negative"),
  gstRate: z.number().min(0).max(100).default(18),
});

const receiptSchema = z.object({
  grnNumber: z.string().trim().min(1, "GRN number is required"),
  vendorId: z.string().min(1, "Vendor is required"),
  receivedDate: z.string().min(1, "Received date is required"),
  vendorInvoiceNumber: z.string().trim().optional().nullable(),
  shippingAndOtherCharges: z.number().min(0).default(0),
  notes: z.string().trim().optional().nullable(),
  items: z.array(receiptItemSchema).min(1, "At least one item is required"),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "30", 10)));

    const where = search
      ? {
          OR: [
            { grnNumber: { contains: search, mode: "insensitive" as const } },
            { vendorInvoiceNumber: { contains: search, mode: "insensitive" as const } },
            { vendor: { name: { contains: search, mode: "insensitive" as const } } },
          ],
        }
      : {};

    const [receipts, latest] = await Promise.all([
      prisma.goodsReceipt.findMany({
        where,
        include: {
          vendor: { select: { id: true, name: true, gstin: true } },
          items: {
            include: {
              item: { select: { id: true, sku: true, name: true, unit: true } },
            },
          },
        },
        orderBy: [{ receivedDate: "desc" }, { createdAt: "desc" }],
        take: limit,
      }),
      prisma.goodsReceipt.findFirst({
        orderBy: { createdAt: "desc" },
        select: { grnNumber: true },
      }),
    ]);

    return SuccessResponse({
      data: {
        receipts,
        lastGrnNumber: latest?.grnNumber || null,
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
    const parsed = receiptSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid goods receipt payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;

    // Pre-compute ex-GST subtotal & proportional freight/job-work allocation
    const baseLines = d.items.map((line) => {
      const lineExclGst = line.quantity * line.unitCostExclGst;
      const gstAmount = (lineExclGst * line.gstRate) / 100;
      return {
        ...line,
        lineExclGst,
        gstAmount,
      };
    });

    const subtotalExclGst = baseLines.reduce((sum, l) => sum + l.lineExclGst, 0);
    const totalGst = baseLines.reduce((sum, l) => sum + l.gstAmount, 0);
    const extraCharges = d.shippingAndOtherCharges || 0;
    const totalAmount = subtotalExclGst + totalGst + extraCharges;

    const resolvedLines = baseLines.map((line) => {
      const share =
        subtotalExclGst > 0
          ? (line.lineExclGst / subtotalExclGst) * extraCharges
          : extraCharges / baseLines.length;
      const landedUnitCost = line.unitCostExclGst + share / line.quantity;
      return {
        itemId: line.itemId,
        quantity: line.quantity,
        unitCostExclGst: line.unitCostExclGst,
        gstRate: line.gstRate,
        gstAmount: Number(line.gstAmount.toFixed(2)),
        landedUnitCost: Number(landedUnitCost.toFixed(4)),
        lineTotal: Number((line.lineExclGst + line.gstAmount).toFixed(2)),
      };
    });

    const created = await prisma.$transaction(async (tx) => {
      const receipt = await tx.goodsReceipt.create({
        data: {
          grnNumber: d.grnNumber,
          vendorId: d.vendorId,
          receivedDate: d.receivedDate,
          vendorInvoiceNumber: d.vendorInvoiceNumber || null,
          subtotalExclGst: Number(subtotalExclGst.toFixed(2)),
          gstAmount: Number(totalGst.toFixed(2)),
          shippingAndOtherCharges: Number(extraCharges.toFixed(2)),
          totalAmount: Number(totalAmount.toFixed(2)),
          status: "POSTED",
          notes: d.notes || null,
          createdById: session.user.id,
          items: {
            create: resolvedLines,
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

      for (const line of resolvedLines) {
        await recordStockIn(tx, {
          itemId: line.itemId,
          quantity: line.quantity,
          unitCost: line.landedUnitCost,
          movementType: StockMovementType.PURCHASE_RECEIPT,
          referenceType: StockReferenceType.GOODS_RECEIPT,
          referenceId: receipt.id,
          userId: session.user.id,
          notes: `GRN ${receipt.grnNumber}`,
        });
      }

      await writeAuditLog(tx, {
        userId: session.user.id,
        action: "GOODS_RECEIPT_POST",
        entity: "GoodsReceipt",
        entityId: receipt.id,
        newData: {
          grnNumber: receipt.grnNumber,
          vendorId: receipt.vendorId,
          totalAmount: Number(receipt.totalAmount),
          itemCount: resolvedLines.length,
        },
      });

      return receipt;
    });

    return SuccessResponse({ data: created, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
