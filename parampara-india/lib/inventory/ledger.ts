import {
  Prisma,
  StockMovementType,
  StockReferenceType,
} from "@prisma/client";
import { AppError } from "@/lib/error-handler";

export type TxClient = Prisma.TransactionClient;

export interface StockInInput {
  itemId: string;
  quantity: number;
  unitCost: number;
  movementType: StockMovementType;
  referenceType: StockReferenceType;
  referenceId: string;
  userId: string;
  notes?: string | null;
  idempotencyKey?: string | null;
}

export interface StockOutInput {
  itemId: string;
  quantity: number;
  movementType: StockMovementType;
  referenceType: StockReferenceType;
  referenceId: string;
  userId: string;
  notes?: string | null;
  allowNegative?: boolean;
  idempotencyKey?: string | null;
}

export interface AuditLogInput {
  userId: string;
  action: string;
  entity: string;
  entityId?: string | null;
  oldData?: Prisma.InputJsonValue;
  newData?: Prisma.InputJsonValue;
  metadata?: Prisma.InputJsonValue;
}

async function lockOrCreateBalance(tx: TxClient, itemId: string) {
  await tx.inventoryBalance.upsert({
    where: { itemId },
    create: {
      itemId,
      quantityOnHand: 0,
      avgUnitCost: 0,
      totalValue: 0,
    },
    update: {},
  });

  const rows = await tx.$queryRaw<
    Array<{ itemId: string; quantityOnHand: Prisma.Decimal; avgUnitCost: Prisma.Decimal }>
  >`
    SELECT "itemId", "quantityOnHand", "avgUnitCost"
    FROM "InventoryBalance"
    WHERE "itemId" = ${itemId}
    FOR UPDATE
  `;

  if (!rows.length) {
    throw new AppError(`Inventory balance not found for item ${itemId}`, 404);
  }

  return {
    quantityOnHand: Number(rows[0].quantityOnHand),
    avgUnitCost: Number(rows[0].avgUnitCost),
  };
}

/**
 * Records an inbound stock movement and updates moving weighted-average cost (WAC).
 */
export async function recordStockIn(tx: TxClient, input: StockInInput) {
  if (input.quantity <= 0) {
    throw new AppError("Inbound stock quantity must be positive", 400);
  }

  if (input.idempotencyKey) {
    const dup = await tx.stockMovement.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      select: { id: true },
    });
    if (dup) {
      throw new AppError("Duplicate stock movement prevented", 409);
    }
  }

  const current = await lockOrCreateBalance(tx, input.itemId);
  const existingQty = current.quantityOnHand;
  const existingAvg = current.avgUnitCost;
  const newQty = existingQty + input.quantity;

  // Guard WAC when starting from zero or negative stock
  const newAvgCost =
    existingQty <= 0 || newQty <= 0
      ? input.unitCost
      : (existingQty * existingAvg + input.quantity * input.unitCost) / newQty;

  const newTotalValue = Math.max(0, newQty) * newAvgCost;
  const movementTotalCost = input.quantity * input.unitCost;

  await tx.inventoryBalance.update({
    where: { itemId: input.itemId },
    data: {
      quantityOnHand: newQty,
      avgUnitCost: newAvgCost,
      totalValue: newTotalValue,
    },
  });

  const movement = await tx.stockMovement.create({
    data: {
      itemId: input.itemId,
      movementType: input.movementType,
      quantityDelta: input.quantity,
      unitCost: input.unitCost,
      totalCost: movementTotalCost,
      balanceQtyAfter: newQty,
      referenceType: input.referenceType,
      referenceId: input.referenceId,
      idempotencyKey: input.idempotencyKey || null,
      notes: input.notes || null,
      createdById: input.userId,
    },
  });

  return { movement, unitCost: input.unitCost, newQty, newAvgCost };
}

/**
 * Records an outbound stock movement at the current moving-average unit cost.
 */
export async function recordStockOut(tx: TxClient, input: StockOutInput) {
  if (input.quantity <= 0) {
    throw new AppError("Outbound stock quantity must be positive", 400);
  }

  if (input.idempotencyKey) {
    const dup = await tx.stockMovement.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      select: { id: true },
    });
    if (dup) {
      throw new AppError("Duplicate stock movement prevented", 409);
    }
  }

  const current = await lockOrCreateBalance(tx, input.itemId);
  const existingQty = current.quantityOnHand;
  const avgCost = current.avgUnitCost;

  if (input.allowNegative !== true && existingQty < input.quantity) {
    const item = await tx.inventoryItem.findUnique({
      where: { id: input.itemId },
      select: { sku: true, name: true },
    });
    throw new AppError(
      `Insufficient stock for ${item?.name || item?.sku || input.itemId}: available ${existingQty}, required ${input.quantity}`,
      409
    );
  }

  const newQty = existingQty - input.quantity;
  const newTotalValue = Math.max(0, newQty) * avgCost;
  const movementTotalCost = input.quantity * avgCost;

  await tx.inventoryBalance.update({
    where: { itemId: input.itemId },
    data: {
      quantityOnHand: newQty,
      totalValue: newTotalValue,
    },
  });

  const movement = await tx.stockMovement.create({
    data: {
      itemId: input.itemId,
      movementType: input.movementType,
      quantityDelta: -input.quantity,
      unitCost: avgCost,
      totalCost: movementTotalCost,
      balanceQtyAfter: newQty,
      referenceType: input.referenceType,
      referenceId: input.referenceId,
      idempotencyKey: input.idempotencyKey || null,
      notes: input.notes || null,
      createdById: input.userId,
    },
  });

  return {
    movement,
    unitCost: avgCost,
    totalCost: movementTotalCost,
    newQty,
    wentNegative: newQty < 0,
  };
}

/**
 * Reconciles physical stock count against current balance inside a row-locked transaction.
 */
export async function recordPhysicalVerification(
  tx: TxClient,
  input: {
    itemId: string;
    countedQuantity: number;
    userId: string;
    referenceId: string;
    notes: string;
    idempotencyKey?: string | null;
  }
) {
  if (input.countedQuantity < 0) {
    throw new AppError("Counted stock quantity cannot be negative", 400);
  }

  if (input.idempotencyKey) {
    const dup = await tx.stockMovement.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      select: { id: true },
    });
    if (dup) {
      throw new AppError("Duplicate stock verification prevented", 409);
    }
  }

  const current = await lockOrCreateBalance(tx, input.itemId);
  const delta = input.countedQuantity - current.quantityOnHand;
  const avgCost = current.avgUnitCost;
  const newTotalValue = Math.max(0, input.countedQuantity) * avgCost;

  await tx.inventoryBalance.update({
    where: { itemId: input.itemId },
    data: {
      quantityOnHand: input.countedQuantity,
      totalValue: newTotalValue,
    },
  });

  const movement = await tx.stockMovement.create({
    data: {
      itemId: input.itemId,
      movementType: StockMovementType.PHYSICAL_VERIFICATION,
      quantityDelta: delta,
      unitCost: avgCost,
      totalCost: Math.abs(delta) * avgCost,
      balanceQtyAfter: input.countedQuantity,
      referenceType: StockReferenceType.MANUAL_ADJUSTMENT,
      referenceId: input.referenceId,
      idempotencyKey: input.idempotencyKey || null,
      notes: input.notes,
      createdById: input.userId,
    },
  });

  return {
    movement,
    previousQty: current.quantityOnHand,
    countedQuantity: input.countedQuantity,
    delta,
  };
}

export async function writeAuditLog(tx: TxClient, input: AuditLogInput) {
  return tx.auditLog.create({
    data: {
      userId: input.userId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId ?? null,
      oldData: input.oldData,
      newData: input.newData,
      metadata: input.metadata,
    },
  });
}
