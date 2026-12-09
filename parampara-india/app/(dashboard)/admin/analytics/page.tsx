import { prisma } from "@/lib/prisma";
import { AnalyticsDashboard } from "@/features/analytics/components/analytics-dashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Analytics | Parampara CRM",
};

const ALL_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "DEMO_SCHEDULED",
  "QUOTATION_SENT",
  "PROPOSAL",
  "NEGOTIATION",
  "WON",
  "LOST",
] as const;

export default async function AnalyticsPage() {
  const [
    invoices,
    invoiceItems,
    enquiries,
    leads,
    inventoryItems,
    goodsReceipts,
    operatingExpenses,
  ] = await Promise.all([
    prisma.invoice.findMany({
      where: { status: { not: "CANCELLED" } },
      select: {
        invoiceDate: true,
        subtotalExclGst: true,
        totalAmount: true,
      },
      orderBy: { invoiceDate: "asc" },
    }),
    prisma.invoiceItem.findMany({
      where: { invoice: { status: { not: "CANCELLED" } } },
      select: {
        model: true,
        quantity: true,
        lineTotal: true,
        cogsAmount: true,
      },
    }),
    prisma.enquiry.findMany({
      select: {
        id: true,
        lead: { select: { id: true } },
      },
    }),
    prisma.lead.findMany({
      select: {
        status: true,
        source: true,
        salesChannel: true,
        value: true,
      },
    }),
    prisma.inventoryItem.findMany({
      where: { isActive: true },
      select: {
        reorderLevel: true,
        balance: {
          select: { quantityOnHand: true, totalValue: true },
        },
      },
    }),
    prisma.goodsReceipt.aggregate({
      where: { status: "POSTED" },
      _sum: { totalAmount: true },
    }),
    prisma.operatingExpense.aggregate({
      _sum: { amountExclGst: true },
    }),
  ]);

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const totalInvoices = invoices.length;
  const avgInvoiceValue = totalInvoices > 0 ? totalRevenue / totalInvoices : 0;

  const currentMonthKey = new Date().toISOString().slice(0, 7); // YYYY-MM
  const currentMonthRevenue = invoices
    .filter((inv) => inv.invoiceDate.startsWith(currentMonthKey))
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  // Monthly Revenue grouped by YYYY-MM
  const monthMap = new Map<string, { revenue: number; invoices: number }>();
  for (const inv of invoices) {
    const key = inv.invoiceDate.slice(0, 7);
    const existing = monthMap.get(key) || { revenue: 0, invoices: 0 };
    existing.revenue += inv.totalAmount;
    existing.invoices += 1;
    monthMap.set(key, existing);
  }
  const monthlyRevenue = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([month, val]) => ({
      month,
      revenue: Math.round(val.revenue),
      invoices: val.invoices,
    }));

  // Top-Selling Models from InvoiceItem
  const modelMap = new Map<string, { units: number; revenue: number }>();
  for (const item of invoiceItems) {
    const key = item.model?.trim() || "OTHER";
    const existing = modelMap.get(key) || { units: 0, revenue: 0 };
    existing.units += item.quantity;
    existing.revenue += item.lineTotal;
    modelMap.set(key, existing);
  }
  const topModels = Array.from(modelMap.entries())
    .map(([model, val]) => ({
      model,
      units: val.units,
      revenue: Math.round(val.revenue),
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);

  // Enquiry Conversion
  const totalEnquiries = enquiries.length;
  const convertedEnquiries = enquiries.filter((e) => Boolean(e.lead)).length;
  const conversionRate =
    totalEnquiries > 0 ? (convertedEnquiries / totalEnquiries) * 100 : 0;

  // Sales by Channel (WON leads)
  const wonLeads = leads.filter((l) => l.status === "WON");
  const channelMap = new Map<string, { deals: number; revenue: number }>();
  for (const lead of wonLeads) {
    const key = (lead.salesChannel || lead.source || "OTHER").toUpperCase();
    const existing = channelMap.get(key) || { deals: 0, revenue: 0 };
    existing.deals += 1;
    existing.revenue += lead.value || 0;
    channelMap.set(key, existing);
  }
  const salesByChannel = Array.from(channelMap.entries())
    .map(([channel, val]) => ({
      channel: channel.replace(/_/g, " "),
      deals: val.deals,
      revenue: Math.round(val.revenue),
    }))
    .sort((a, b) => b.deals - a.deals);

  // Pipeline Stages
  const statusMap = new Map<string, number>();
  for (const s of ALL_STATUSES) statusMap.set(s, 0);
  for (const lead of leads) {
    statusMap.set(lead.status, (statusMap.get(lead.status) || 0) + 1);
  }
  const pipelineStages = ALL_STATUSES.map((status) => ({
    status,
    count: statusMap.get(status) || 0,
  }));

  const revenueExclGst = invoices.reduce((sum, inv) => sum + inv.subtotalExclGst, 0);
  const totalCogs = invoiceItems.reduce(
    (sum, item) => sum + Number(item.cogsAmount || 0),
    0
  );
  const grossProfit = revenueExclGst - totalCogs;
  const grossMarginPct = revenueExclGst > 0 ? (grossProfit / revenueExclGst) * 100 : 0;
  const totalOperatingExpenses = Number(operatingExpenses._sum.amountExclGst || 0);
  const netProfit = grossProfit - totalOperatingExpenses;
  const inventoryValuation = inventoryItems.reduce(
    (sum, it) => sum + Number(it.balance?.totalValue || 0),
    0
  );
  const lowStockCount = inventoryItems.filter(
    (it) => Number(it.balance?.quantityOnHand || 0) <= it.reorderLevel
  ).length;
  const totalProcurementSpend = Number(goodsReceipts._sum.totalAmount || 0);

  return (
    <AnalyticsDashboard
      kpis={{
        totalRevenue,
        currentMonthRevenue,
        totalInvoices,
        avgInvoiceValue,
        totalEnquiries,
        convertedEnquiries,
        conversionRate,
        wonLeadsCount: wonLeads.length,
        totalLeadsCount: leads.length,
      }}
      profitability={{
        revenueExclGst,
        totalCogs,
        grossProfit,
        grossMarginPct,
        totalOperatingExpenses,
        netProfit,
        inventoryValuation,
        lowStockCount,
        totalProcurementSpend,
      }}
      monthlyRevenue={monthlyRevenue}
      topModels={topModels}
      salesByChannel={salesByChannel}
      pipelineStages={pipelineStages}
    />
  );
}
