export interface PurchaseBillLineInput {
  itemId: string;
  description?: string | null;
  quantity: number;
  unitPrice: number;
  discountAmount?: number;
  gstRate?: number;
}

export interface CalculatedPurchaseBillLine {
  itemId: string;
  description: string | null;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  gstRate: number;
  netExclGst: number;
  gstAmount: number;
  allocatedFreight: number;
  landedUnitCost: number;
  lineTotal: number;
}

export interface CalculatedPurchaseBill {
  subtotalExclGst: number;
  discountTotal: number;
  gstAmount: number;
  freightAndAdditionalCosts: number;
  billTotal: number;
  items: CalculatedPurchaseBillLine[];
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function round4(n: number): number {
  return Math.round((n + Number.EPSILON) * 10000) / 10000;
}

/**
 * Computes Purchase Bill totals and landed unit costs.
 *
 * Accounting rules:
 * - Recoverable input GST is tracked separately and excluded from inventory landed cost.
 * - Line discounts reduce the ex-GST taxable value before GST is applied.
 * - Freight & additional landed costs are allocated proportionally by net ex-GST line value.
 */
export function calculatePurchaseBill(
  lines: PurchaseBillLineInput[],
  freightAndAdditionalCosts: number = 0
): CalculatedPurchaseBill {
  if (lines.length === 0) {
    throw new Error("At least one line item is required");
  }

  const freight = Math.max(0, freightAndAdditionalCosts || 0);

  const pre = lines.map((line) => {
    const qty = line.quantity;
    const unitPrice = line.unitPrice;
    const gross = qty * unitPrice;
    const discount = Math.min(gross, Math.max(0, line.discountAmount || 0));
    const netExclGst = Math.max(0, gross - discount);
    const gstRate = Math.max(0, line.gstRate ?? 18);
    const gstAmount = (netExclGst * gstRate) / 100;
    return {
      itemId: line.itemId,
      description: line.description || null,
      quantity: qty,
      unitPrice,
      discountAmount: round2(discount),
      gstRate,
      netExclGst,
      gstAmount,
    };
  });

  const subtotalExclGst = pre.reduce((s, l) => s + l.netExclGst, 0);
  const discountTotal = pre.reduce((s, l) => s + l.discountAmount, 0);
  const totalGst = pre.reduce((s, l) => s + l.gstAmount, 0);
  const billTotal = subtotalExclGst + totalGst + freight;

  const items: CalculatedPurchaseBillLine[] = pre.map((l) => {
    const allocatedFreight =
      subtotalExclGst > 0
        ? (l.netExclGst / subtotalExclGst) * freight
        : freight / pre.length;
    const landedUnitCost = l.quantity > 0 ? (l.netExclGst + allocatedFreight) / l.quantity : 0;

    return {
      itemId: l.itemId,
      description: l.description,
      quantity: l.quantity,
      unitPrice: round4(l.unitPrice),
      discountAmount: l.discountAmount,
      gstRate: l.gstRate,
      netExclGst: round2(l.netExclGst),
      gstAmount: round2(l.gstAmount),
      allocatedFreight: round2(allocatedFreight),
      landedUnitCost: round4(landedUnitCost),
      lineTotal: round2(l.netExclGst + l.gstAmount),
    };
  });

  return {
    subtotalExclGst: round2(subtotalExclGst),
    discountTotal: round2(discountTotal),
    gstAmount: round2(totalGst),
    freightAndAdditionalCosts: round2(freight),
    billTotal: round2(billTotal),
    items,
  };
}
