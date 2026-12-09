import { StockMovementType, StockReferenceType } from "@prisma/client";
import { AppError } from "@/lib/error-handler";
import { recordStockIn, recordStockOut, TxClient, writeAuditLog } from "./ledger";

export interface InvoiceLineInput {
  description: string;
  model: string;
  quantity: number;
  rate: number;
  taxableValue: number;
  gstAmount: number;
  lineTotal: number;
  inventoryItemId?: string | null;
}

export interface StockWarning {
  itemId: string;
  model: string;
  name: string;
  balanceAfter: number;
}

/**
 * Matches invoice line items to InventoryItem records (via explicit ID or linkedModel),
 * reconciles net stock movements for create/edit, and returns items enriched with
 * `inventoryItemId` and `cogsAmount`.
 */
export async function syncInvoiceStock(
  tx: TxClient,
  params: {
    invoiceId: string;
    invoiceNumber: string;
    userId: string;
    lineItems: InvoiceLineInput[];
    isEdit: boolean;
    wasStockDeducted?: boolean;
  }
) {
  // Compute net already-deducted quantities for this invoice from StockMovement
  const previousNetByItem = new Map<string, { qty: number; avgCost: number }>();
  if (params.isEdit) {
    const prevMovements = await tx.stockMovement.findMany({
      where: {
        referenceType: StockReferenceType.INVOICE,
        referenceId: params.invoiceId,
      },
      orderBy: { createdAt: "asc" },
    });

    // Historical invoice safeguard: do not retroactively deduct stock on edit
    if (!params.wasStockDeducted && prevMovements.length === 0) {
      return {
        enrichedItems: params.lineItems.map((line) => ({
          description: line.description,
          model: line.model,
          quantity: line.quantity,
          rate: line.rate,
          taxableValue: line.taxableValue,
          gstAmount: line.gstAmount,
          lineTotal: line.lineTotal,
          inventoryItemId: line.inventoryItemId || null,
          cogsAmount: null,
        })),
        stockDeducted: false,
        warnings: [] as StockWarning[],
      };
    }

    for (const mov of prevMovements) {
      const deducted = -Number(mov.quantityDelta);
      const prev = previousNetByItem.get(mov.itemId) || {
        qty: 0,
        avgCost: Number(mov.unitCost),
      };
      prev.qty += deducted;
      if (Number(mov.unitCost) > 0) prev.avgCost = Number(mov.unitCost);
      previousNetByItem.set(mov.itemId, prev);
    }
  }

  const inventoryItems = await tx.inventoryItem.findMany({
    where: { isActive: true },
    include: { balance: true },
  });

  const byId = new Map(inventoryItems.map((it) => [it.id, it]));
  const byModel = new Map(
    inventoryItems
      .filter((it) => it.linkedModel)
      .map((it) => [it.linkedModel!.trim().toLowerCase(), it])
  );

  // Exact mapping only (explicit inventoryItemId or exact linkedModel)
  const matchedLines = params.lineItems.map((line) => {
    const matched =
      (line.inventoryItemId ? byId.get(line.inventoryItemId) : undefined) ||
      (line.model?.trim() ? byModel.get(line.model.trim().toLowerCase()) : undefined);
    return { line, matched };
  });

  // Aggregate desired quantities by inventoryItemId
  const desiredByItem = new Map<string, number>();
  for (const { line, matched } of matchedLines) {
    if (!matched) continue;
    desiredByItem.set(matched.id, (desiredByItem.get(matched.id) || 0) + line.quantity);
  }

  const allItemIds = new Set([...previousNetByItem.keys(), ...desiredByItem.keys()]);
  const warnings: StockWarning[] = [];
  const unitCostByItem = new Map<string, number>();

  for (const itemId of allItemIds) {
    const prev = previousNetByItem.get(itemId);
    const prevQty = prev?.qty || 0;
    const desiredQty = desiredByItem.get(itemId) || 0;
    const delta = desiredQty - prevQty; // >0 means deduct more, <0 means reverse

    const item = byId.get(itemId);
    const currentAvg = Number(item?.balance?.avgUnitCost || prev?.avgCost || 0);
    unitCostByItem.set(itemId, currentAvg);

    if (delta > 0) {
      const res = await recordStockOut(tx, {
        itemId,
        quantity: delta,
        movementType: StockMovementType.SALE_DEDUCTION,
        referenceType: StockReferenceType.INVOICE,
        referenceId: params.invoiceId,
        userId: params.userId,
        notes: `Invoice ${params.invoiceNumber}`,
        allowNegative: false,
      });
      unitCostByItem.set(itemId, res.unitCost);
      if (res.wentNegative && item) {
        warnings.push({
          itemId,
          model: item.linkedModel || item.sku,
          name: item.name,
          balanceAfter: res.newQty,
        });
      }
    } else if (delta < 0) {
      const reverseQty = Math.abs(delta);
      const reversalCost = prev?.avgCost || currentAvg;
      await recordStockIn(tx, {
        itemId,
        quantity: reverseQty,
        unitCost: reversalCost,
        movementType: StockMovementType.SALE_REVERSAL,
        referenceType: StockReferenceType.INVOICE,
        referenceId: params.invoiceId,
        userId: params.userId,
        notes: `Invoice ${params.invoiceNumber} edit reversal`,
      });
    }
  }

  const enrichedItems = matchedLines.map(({ line, matched }) => {
    if (!matched) {
      return {
        description: line.description,
        model: line.model,
        quantity: line.quantity,
        rate: line.rate,
        taxableValue: line.taxableValue,
        gstAmount: line.gstAmount,
        lineTotal: line.lineTotal,
        inventoryItemId: null,
        cogsAmount: null,
      };
    }
    const unitCost = unitCostByItem.get(matched.id) || 0;
    return {
      description: line.description,
      model: line.model,
      quantity: line.quantity,
      rate: line.rate,
      taxableValue: line.taxableValue,
      gstAmount: line.gstAmount,
      lineTotal: line.lineTotal,
      inventoryItemId: matched.id,
      cogsAmount: Number((line.quantity * unitCost).toFixed(2)),
    };
  });

  if (allItemIds.size > 0) {
    await writeAuditLog(tx, {
      userId: params.userId,
      action: params.isEdit ? "INVOICE_STOCK_RECONCILE" : "INVOICE_STOCK_DEDUCT",
      entity: "Invoice",
      entityId: params.invoiceId,
      newData: {
        invoiceNumber: params.invoiceNumber,
        items: enrichedItems.map((i) => ({
          model: i.model,
          quantity: i.quantity,
          inventoryItemId: i.inventoryItemId,
          cogsAmount: i.cogsAmount,
        })),
      },
    });
  }

  return {
    enrichedItems,
    stockDeducted: allItemIds.size > 0,
    warnings,
  };
}

/**
 * Reverses any net stock deductions associated with an invoice before deletion.
 */
export async function reverseInvoiceStockOnDelete(
  tx: TxClient,
  params: {
    invoiceId: string;
    invoiceNumber: string;
    userId: string;
  }
) {
  const movements = await tx.stockMovement.findMany({
    where: {
      referenceType: StockReferenceType.INVOICE,
      referenceId: params.invoiceId,
    },
    orderBy: { createdAt: "asc" },
  });

  if (movements.length === 0) return;

  const netDeductedByItem = new Map<string, { qty: number; unitCost: number }>();
  for (const mov of movements) {
    const deducted = -Number(mov.quantityDelta);
    const prev = netDeductedByItem.get(mov.itemId) || {
      qty: 0,
      unitCost: Number(mov.unitCost),
    };
    prev.qty += deducted;
    if (Number(mov.unitCost) > 0) prev.unitCost = Number(mov.unitCost);
    netDeductedByItem.set(mov.itemId, prev);
  }

  for (const [itemId, info] of netDeductedByItem.entries()) {
    if (info.qty > 0) {
      await recordStockIn(tx, {
        itemId,
        quantity: info.qty,
        unitCost: info.unitCost,
        movementType: StockMovementType.SALE_REVERSAL,
        referenceType: StockReferenceType.INVOICE,
        referenceId: params.invoiceId,
        userId: params.userId,
        notes: `Reversed on delete of ${params.invoiceNumber}`,
      });
    }
  }

  await writeAuditLog(tx, {
    userId: params.userId,
    action: "INVOICE_DELETE_REVERSAL",
    entity: "Invoice",
    entityId: params.invoiceId,
    oldData: { invoiceNumber: params.invoiceNumber },
  });
}

/**
 * Cancels an invoice, restores eligible finished stock, reverses COGS,
 * and preserves the original invoice and reversal history.
 */
export async function cancelInvoiceAndRestoreStock(
  tx: TxClient,
  params: {
    invoiceId: string;
    userId: string;
  }
) {
  const invoice = await tx.invoice.findUnique({
    where: { id: params.invoiceId },
    select: {
      id: true,
      invoiceNumber: true,
      status: true,
      stockDeducted: true,
      totalAmount: true,
    },
  });

  if (!invoice) {
    throw new AppError("Invoice not found", 404);
  }
  if (invoice.status === "CANCELLED") {
    throw new AppError("Invoice is already cancelled", 409);
  }

  if (invoice.stockDeducted) {
    await reverseInvoiceStockOnDelete(tx, {
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      userId: params.userId,
    });
  }

  await tx.invoiceItem.updateMany({
    where: { invoiceId: invoice.id },
    data: { cogsAmount: 0 },
  });

  const cancelled = await tx.invoice.update({
    where: { id: invoice.id },
    data: {
      status: "CANCELLED",
      stockDeducted: false,
    },
    include: { items: true },
  });

  await writeAuditLog(tx, {
    userId: params.userId,
    action: "INVOICE_CANCEL",
    entity: "Invoice",
    entityId: invoice.id,
    oldData: { status: invoice.status, totalAmount: invoice.totalAmount },
    newData: { status: "CANCELLED" },
  });

  return cancelled;
}
