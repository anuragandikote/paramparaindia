import { NextRequest } from "next/server";
import { z } from "zod";
import { StockMovementType, StockReferenceType } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";
import {
  recordPhysicalVerification,
  recordStockIn,
  recordStockOut,
  writeAuditLog,
} from "@/lib/inventory/ledger";

const adjustmentSchema = z.object({
  itemId: z.string().min(1, "Item is required"),
  operation: z
    .enum([
      "OPENING_STOCK",
      "ADJUSTMENT_IN",
      "ADJUSTMENT_OUT",
      "DAMAGED",
      "PURCHASE_RETURN",
      "SUPPLIER_RETURN",
      "PHYSICAL_VERIFICATION",
    ])
    .optional(),
  direction: z.enum(["IN", "OUT"]).optional(),
  quantity: z.number().min(0, "Quantity cannot be negative"),
  unitCost: z.number().min(0).optional(),
  notes: z.string().trim().min(1, "Reason/notes are required for every stock adjustment"),
  idempotencyKey: z.string().trim().optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const json = await request.json();
    const parsed = adjustmentSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid stock operation payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const operation =
      d.operation || (d.direction === "OUT" ? "ADJUSTMENT_OUT" : "ADJUSTMENT_IN");
    const refId = `OP-${Date.now()}`;

    const result = await prisma.$transaction(async (tx) => {
      if (operation === "PHYSICAL_VERIFICATION") {
        const res = await recordPhysicalVerification(tx, {
          itemId: d.itemId,
          countedQuantity: d.quantity,
          userId: session.user.id,
          referenceId: refId,
          notes: d.notes,
          idempotencyKey: d.idempotencyKey,
        });
        await writeAuditLog(tx, {
          userId: session.user.id,
          action: "STOCK_PHYSICAL_VERIFICATION",
          entity: "InventoryItem",
          entityId: d.itemId,
          newData: {
            previousQty: res.previousQty,
            countedQuantity: res.countedQuantity,
            delta: res.delta,
            notes: d.notes,
          },
        });
        return res;
      }

      if (operation === "OPENING_STOCK" || operation === "ADJUSTMENT_IN") {
        const res = await recordStockIn(tx, {
          itemId: d.itemId,
          quantity: d.quantity,
          unitCost: d.unitCost ?? 0,
          movementType:
            operation === "OPENING_STOCK"
              ? StockMovementType.OPENING_STOCK
              : StockMovementType.ADJUSTMENT_IN,
          referenceType: StockReferenceType.MANUAL_ADJUSTMENT,
          referenceId: refId,
          userId: session.user.id,
          notes: d.notes,
          idempotencyKey: d.idempotencyKey,
        });
        await writeAuditLog(tx, {
          userId: session.user.id,
          action: `STOCK_${operation}`,
          entity: "InventoryItem",
          entityId: d.itemId,
          newData: { quantity: d.quantity, unitCost: d.unitCost ?? 0, notes: d.notes },
        });
        return res;
      }

      const movementTypeMap: Record<string, StockMovementType> = {
        ADJUSTMENT_OUT: StockMovementType.ADJUSTMENT_OUT,
        DAMAGED: StockMovementType.DAMAGED,
        PURCHASE_RETURN: StockMovementType.PURCHASE_RETURN,
        SUPPLIER_RETURN: StockMovementType.SUPPLIER_RETURN,
      };

      const res = await recordStockOut(tx, {
        itemId: d.itemId,
        quantity: d.quantity,
        movementType: movementTypeMap[operation] || StockMovementType.ADJUSTMENT_OUT,
        referenceType: StockReferenceType.MANUAL_ADJUSTMENT,
        referenceId: refId,
        userId: session.user.id,
        notes: d.notes,
        allowNegative: false,
        idempotencyKey: d.idempotencyKey,
      });
      await writeAuditLog(tx, {
        userId: session.user.id,
        action: `STOCK_${operation}`,
        entity: "InventoryItem",
        entityId: d.itemId,
        newData: { quantity: d.quantity, notes: d.notes },
      });
      return res;
    });

    return SuccessResponse({ data: result, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
