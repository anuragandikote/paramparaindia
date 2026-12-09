import { prisma } from "@/lib/prisma";

const KNOWN_MODELS = ["W1", "W1A", "W2", "W3", "W4", "W6", "W8"] as const;

export interface ProfitabilityFilter {
  startDate?: string;
  endDate?: string;
}

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export async function getProfitabilityReport(filter: ProfitabilityFilter = {}) {
  const { startDate, endDate } = filter;

  const invoiceDateWhere =
    startDate || endDate
      ? {
          invoiceDate: {
            ...(startDate ? { gte: startDate } : {}),
            ...(endDate ? { lte: endDate } : {}),
          },
        }
      : {};

  const expenseDateWhere =
    startDate || endDate
      ? {
          expenseDate: {
            ...(startDate ? { gte: startDate } : {}),
            ...(endDate ? { lte: endDate } : {}),
          },
        }
      : {};

  const paymentDateWhere =
    startDate || endDate
      ? {
          paymentDate: {
            ...(startDate ? { gte: startDate } : {}),
            ...(endDate ? { lte: endDate } : {}),
          },
        }
      : {};

  const [
    invoices,
    expenses,
    inventoryItems,
    postedBills,
    draftBills,
    vendorPayments,
    recurringTemplates,
  ] = await Promise.all([
    prisma.invoice.findMany({
      where: {
        status: { not: "CANCELLED" },
        ...invoiceDateWhere,
      },
      include: {
        items: true,
      },
      orderBy: { invoiceDate: "asc" },
    }),
    prisma.operatingExpense.findMany({
      where: expenseDateWhere,
      include: {
        categoryConfig: { select: { name: true } },
      },
      orderBy: { expenseDate: "asc" },
    }),
    prisma.inventoryItem.findMany({
      where: { isActive: true },
      include: {
        category: { select: { name: true } },
        balance: true,
      },
    }),
    prisma.purchaseBill.findMany({
      where: {
        status: { notIn: ["DRAFT", "CANCELLED"] },
        ...invoiceDateWhere,
      },
      include: {
        vendor: { select: { id: true, name: true } },
      },
    }),
    prisma.purchaseBill.aggregate({
      where: { status: "DRAFT" },
      _sum: { billTotal: true },
      _count: true,
    }),
    prisma.vendorPayment.findMany({
      where: paymentDateWhere,
      select: { vendorId: true, amount: true, unallocatedAmount: true },
    }),
    prisma.recurringExpense.aggregate({
      where: { isActive: true },
      _sum: { amountExclGst: true },
      _count: true,
    }),
  ]);

  // ── Core P&L Metrics ─────────────────────────────────────
  let totalInvoiceRevenue = 0;
  let netRevenueExclGst = 0;
  let gstCollected = 0;
  let totalCogs = 0;

  const monthlyMap = new Map<
    string,
    { invoiceTotal: number; netRevenue: number; cogs: number; expenses: number }
  >();
  const yearlyMap = new Map<
    string,
    { invoiceTotal: number; netRevenue: number; cogs: number; expenses: number }
  >();
  const productMap = new Map<
    string,
    { product: string; units: number; netRevenue: number; cogs: number }
  >();
  const modelMap = new Map<
    string,
    { model: string; units: number; netRevenue: number; cogs: number }
  >();

  for (const m of KNOWN_MODELS) {
    modelMap.set(m, { model: m, units: 0, netRevenue: 0, cogs: 0 });
  }

  for (const inv of invoices) {
    totalInvoiceRevenue += inv.totalAmount;
    netRevenueExclGst += inv.subtotalExclGst;
    gstCollected += inv.cgst + inv.sgst + inv.igst;

    const invCogs = inv.items.reduce((s, it) => s + Number(it.cogsAmount || 0), 0);
    totalCogs += invCogs;

    const monthKey = inv.invoiceDate.slice(0, 7);
    const mEntry = monthlyMap.get(monthKey) || {
      invoiceTotal: 0,
      netRevenue: 0,
      cogs: 0,
      expenses: 0,
    };
    mEntry.invoiceTotal += inv.totalAmount;
    mEntry.netRevenue += inv.subtotalExclGst;
    mEntry.cogs += invCogs;
    monthlyMap.set(monthKey, mEntry);

    const yearKey = inv.invoiceDate.slice(0, 4);
    const yEntry = yearlyMap.get(yearKey) || {
      invoiceTotal: 0,
      netRevenue: 0,
      cogs: 0,
      expenses: 0,
    };
    yEntry.invoiceTotal += inv.totalAmount;
    yEntry.netRevenue += inv.subtotalExclGst;
    yEntry.cogs += invCogs;
    yearlyMap.set(yearKey, yEntry);

    for (const item of inv.items) {
      const itemNetRev = item.taxableValue;
      const itemCogs = Number(item.cogsAmount || 0);

      const prodKey = item.model?.trim()
        ? `${item.model.trim().toUpperCase()} — ${item.description || "Stove"}`
        : item.description || "Other";
      const pEntry = productMap.get(prodKey) || {
        product: prodKey,
        units: 0,
        netRevenue: 0,
        cogs: 0,
      };
      pEntry.units += item.quantity;
      pEntry.netRevenue += itemNetRev;
      pEntry.cogs += itemCogs;
      productMap.set(prodKey, pEntry);

      const rawModel = item.model?.trim().toUpperCase() || "OTHER";
      const modelKey = (KNOWN_MODELS as readonly string[]).includes(rawModel)
        ? rawModel
        : "OTHER";
      const modEntry = modelMap.get(modelKey) || {
        model: modelKey,
        units: 0,
        netRevenue: 0,
        cogs: 0,
      };
      modEntry.units += item.quantity;
      modEntry.netRevenue += itemNetRev;
      modEntry.cogs += itemCogs;
      modelMap.set(modelKey, modEntry);
    }
  }

  let totalOperatingExpenses = 0;
  let paidExpensesCash = 0;
  const expenseCategoryMap = new Map<
    string,
    { category: string; count: number; amountExclGst: number; gstAmount: number; total: number }
  >();

  for (const exp of expenses) {
    const excl = Number(exp.amountExclGst);
    const gst = Number(exp.gstAmount);
    const tot = Number(exp.totalAmount);
    totalOperatingExpenses += excl;
    if (exp.paymentStatus === "PAID") {
      paidExpensesCash += tot;
    }

    const monthKey = exp.expenseDate.slice(0, 7);
    const mEntry = monthlyMap.get(monthKey) || {
      invoiceTotal: 0,
      netRevenue: 0,
      cogs: 0,
      expenses: 0,
    };
    mEntry.expenses += excl;
    monthlyMap.set(monthKey, mEntry);

    const yearKey = exp.expenseDate.slice(0, 4);
    const yEntry = yearlyMap.get(yearKey) || {
      invoiceTotal: 0,
      netRevenue: 0,
      cogs: 0,
      expenses: 0,
    };
    yEntry.expenses += excl;
    yearlyMap.set(yearKey, yEntry);

    const catName = exp.categoryConfig?.name || exp.category.replace(/_/g, " ");
    const cEntry = expenseCategoryMap.get(catName) || {
      category: catName,
      count: 0,
      amountExclGst: 0,
      gstAmount: 0,
      total: 0,
    };
    cEntry.count += 1;
    cEntry.amountExclGst += excl;
    cEntry.gstAmount += gst;
    cEntry.total += tot;
    expenseCategoryMap.set(catName, cEntry);
  }

  const grossProfit = netRevenueExclGst - totalCogs;
  const grossMarginPct =
    netRevenueExclGst > 0 ? (grossProfit / netRevenueExclGst) * 100 : 0;
  const netOperatingProfit = grossProfit - totalOperatingExpenses;

  // ── Balance Sheet / Cash / Commitments ───────────────────
  const inventoryValuation = inventoryItems.reduce(
    (s, it) => s + Number(it.balance?.totalValue || 0),
    0
  );

  const invCatMap = new Map<
    string,
    { category: string; skus: number; units: number; valuation: number }
  >();
  for (const it of inventoryItems) {
    const cat = it.category?.name || "Uncategorized";
    const e = invCatMap.get(cat) || { category: cat, skus: 0, units: 0, valuation: 0 };
    e.skus += 1;
    e.units += Number(it.balance?.quantityOnHand || 0);
    e.valuation += Number(it.balance?.totalValue || 0);
    invCatMap.set(cat, e);
  }

  const vendorOutstandingBalance = postedBills.reduce(
    (s, b) => s + Number(b.outstandingAmount),
    0
  );
  const vendorPaymentsCash = vendorPayments.reduce((s, p) => s + Number(p.amount), 0);
  const cashPaymentsMade = vendorPaymentsCash + paidExpensesCash;
  const purchaseCommitments =
    Number(draftBills._sum.billTotal || 0) +
    Number(recurringTemplates._sum.amountExclGst || 0);

  // Vendor Purchase & Payable Reports
  const today = new Date().toISOString().slice(0, 10);
  const vendorReportMap = new Map<
    string,
    {
      vendorId: string;
      vendorName: string;
      billsCount: number;
      exclGst: number;
      gst: number;
      totalBilled: number;
      paid: number;
      outstanding: number;
      overdue: number;
    }
  >();

  for (const b of postedBills) {
    const v = vendorReportMap.get(b.vendorId) || {
      vendorId: b.vendorId,
      vendorName: b.vendor.name,
      billsCount: 0,
      exclGst: 0,
      gst: 0,
      totalBilled: 0,
      paid: 0,
      outstanding: 0,
      overdue: 0,
    };
    v.billsCount += 1;
    v.exclGst += Number(b.subtotalExclGst);
    v.gst += Number(b.gstAmount);
    v.totalBilled += Number(b.billTotal);
    v.paid += Number(b.paidAmount);
    v.outstanding += Number(b.outstandingAmount);
    if (b.dueDate && b.dueDate < today && Number(b.outstandingAmount) > 0) {
      v.overdue += Number(b.outstandingAmount);
    }
    vendorReportMap.set(b.vendorId, v);
  }

  const formatPnlRow = (
    period: string,
    v: { invoiceTotal: number; netRevenue: number; cogs: number; expenses: number }
  ) => {
    const gp = v.netRevenue - v.cogs;
    const nop = gp - v.expenses;
    return {
      period,
      invoiceTotal: round2(v.invoiceTotal),
      netRevenue: round2(v.netRevenue),
      cogs: round2(v.cogs),
      grossProfit: round2(gp),
      grossMarginPct: v.netRevenue > 0 ? round2((gp / v.netRevenue) * 100) : 0,
      operatingExpenses: round2(v.expenses),
      netOperatingProfit: round2(nop),
    };
  };

  return {
    period: {
      startDate: startDate || null,
      endDate: endDate || null,
    },
    kpis: {
      totalInvoiceRevenue: round2(totalInvoiceRevenue),
      netRevenueExclGst: round2(netRevenueExclGst),
      gstCollected: round2(gstCollected),
      cogs: round2(totalCogs),
      grossProfit: round2(grossProfit),
      grossMarginPct: round2(grossMarginPct),
      operatingExpenses: round2(totalOperatingExpenses),
      netOperatingProfit: round2(netOperatingProfit),
      inventoryValuation: round2(inventoryValuation),
      vendorOutstandingBalance: round2(vendorOutstandingBalance),
      cashPaymentsMade: round2(cashPaymentsMade),
      purchaseCommitments: round2(purchaseCommitments),
      invoiceCount: invoices.length,
    },
    reports: {
      monthlyPnl: Array.from(monthlyMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([period, v]) => formatPnlRow(period, v)),
      yearlyPnl: Array.from(yearlyMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([period, v]) => formatPnlRow(period, v)),
      productProfitability: Array.from(productMap.values())
        .map((p) => {
          const gp = p.netRevenue - p.cogs;
          return {
            ...p,
            netRevenue: round2(p.netRevenue),
            cogs: round2(p.cogs),
            grossProfit: round2(gp),
            marginPct: p.netRevenue > 0 ? round2((gp / p.netRevenue) * 100) : 0,
          };
        })
        .sort((a, b) => b.netRevenue - a.netRevenue),
      modelProfitability: Array.from(modelMap.values()).map((m) => {
        const gp = m.netRevenue - m.cogs;
        return {
          ...m,
          netRevenue: round2(m.netRevenue),
          cogs: round2(m.cogs),
          grossProfit: round2(gp),
          marginPct: m.netRevenue > 0 ? round2((gp / m.netRevenue) * 100) : 0,
        };
      }),
      vendorPurchases: Array.from(vendorReportMap.values()).sort(
        (a, b) => b.totalBilled - a.totalBilled
      ),
      inventoryValuation: Array.from(invCatMap.values()).sort(
        (a, b) => b.valuation - a.valuation
      ),
      expenseCategories: Array.from(expenseCategoryMap.values()).sort(
        (a, b) => b.amountExclGst - a.amountExclGst
      ),
      vendorPayables: Array.from(vendorReportMap.values())
        .filter((v) => v.outstanding > 0)
        .sort((a, b) => b.outstanding - a.outstanding),
    },
  };
}
