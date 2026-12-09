import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { getProfitabilityReport } from "@/lib/analytics/profitability";
import { getKolkataToday } from "@/lib/expenses/recurrence";
import { triggerN8nWorkflow } from "@/lib/integrations/n8n";

function fmtInr(v: number) {
  return `₹${Math.round(v).toLocaleString("en-IN")}`;
}

export async function buildDayEndReportData(dateStr?: string) {
  const reportDate = dateStr || getKolkataToday();
  const monthStart = `${reportDate.slice(0, 7)}-01`;

  const startUtc = new Date(`${reportDate}T00:00:00.000+05:30`);
  const endUtc = new Date(`${reportDate}T23:59:59.999+05:30`);

  const [dailyPnl, mtdPnl, items, todaysMovements] = await Promise.all([
    getProfitabilityReport({ startDate: reportDate, endDate: reportDate }),
    getProfitabilityReport({ startDate: monthStart, endDate: reportDate }),
    prisma.inventoryItem.findMany({
      where: { isActive: true },
      include: {
        category: { select: { name: true } },
        balance: true,
      },
      orderBy: [{ type: "asc" }, { name: "asc" }],
    }),
    prisma.stockMovement.findMany({
      where: {
        createdAt: { gte: startUtc, lte: endUtc },
      },
      include: {
        item: { select: { sku: true, name: true, unit: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const stockRows = items.map((it) => {
    const qty = Number(it.balance?.quantityOnHand || 0);
    const avgCost = Number(it.balance?.avgUnitCost || 0);
    const value = Number(it.balance?.totalValue || 0);
    return {
      sku: it.sku,
      name: it.name,
      category: it.category?.name || "Uncategorized",
      unit: it.unit,
      qty,
      avgCost,
      value,
      reorderLevel: it.reorderLevel,
      isLow: qty <= it.reorderLevel,
    };
  });

  const lowStock = stockRows.filter((s) => s.isLow);
  const totalValuation = stockRows.reduce((s, r) => s + r.value, 0);

  return {
    reportDate,
    daily: dailyPnl.kpis,
    mtd: mtdPnl.kpis,
    stock: {
      totalItems: stockRows.length,
      totalValuation,
      lowStockCount: lowStock.length,
      lowStock,
      rows: stockRows,
      todaysMovements: todaysMovements.map((m) => ({
        sku: m.item.sku,
        name: m.item.name,
        unit: m.item.unit,
        type: m.movementType,
        delta: Number(m.quantityDelta),
        balanceAfter: Number(m.balanceQtyAfter),
      })),
    },
  };
}

export function renderDayEndEmailHtml(
  data: Awaited<ReturnType<typeof buildDayEndReportData>>
) {
  const { reportDate, daily, mtd, stock } = data;

  const stockTableRows = stock.rows
    .slice(0, 40)
    .map(
      (r) => `
      <tr>
        <td style="padding:6px 8px;border-bottom:1px solid #e7e5e4;font-family:monospace;font-size:12px;">${r.sku}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e7e5e4;font-size:12px;">${r.name}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e7e5e4;font-size:12px;">${r.category}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e7e5e4;text-align:right;font-family:monospace;font-size:12px;${r.isLow ? "color:#dc2626;font-weight:700;" : ""}">${r.qty} ${r.unit}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e7e5e4;text-align:right;font-family:monospace;font-size:12px;">₹${r.avgCost.toFixed(2)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e7e5e4;text-align:right;font-family:monospace;font-size:12px;">${fmtInr(r.value)}</td>
      </tr>`
    )
    .join("");

  const movementRows =
    stock.todaysMovements.length === 0
      ? `<tr><td colspan="4" style="padding:10px;text-align:center;color:#78716c;font-size:12px;">No stock movements recorded today.</td></tr>`
      : stock.todaysMovements
          .slice(0, 30)
          .map(
            (m) => `
          <tr>
            <td style="padding:6px 8px;border-bottom:1px solid #e7e5e4;font-size:12px;">${m.sku} — ${m.name}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #e7e5e4;font-size:12px;">${m.type}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #e7e5e4;text-align:right;font-family:monospace;font-size:12px;color:${m.delta >= 0 ? "#15803d" : "#c2410c"};">${m.delta >= 0 ? `+${m.delta}` : m.delta} ${m.unit}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #e7e5e4;text-align:right;font-family:monospace;font-size:12px;">${m.balanceAfter} ${m.unit}</td>
          </tr>`
          )
          .join("");

  return `
  <div style="font-family:system-ui,-apple-system,sans-serif;max-width:720px;margin:0 auto;color:#1c1917;background:#faf7f2;padding:24px;">
    <div style="background:#ffffff;border:1px solid #e7e5e4;border-radius:12px;padding:24px;">
      <h1 style="margin:0;font-size:20px;color:#1c1917;">Parampara India — Day-End P&amp;L &amp; Stock Report</h1>
      <p style="margin:4px 0 20px;font-size:13px;color:#57534e;">Business Date: <strong>${reportDate}</strong> (Asia/Kolkata)</p>

      <h2 style="font-size:14px;text-transform:uppercase;letter-spacing:0.05em;color:#9a3412;margin:0 0 10px;">Today's P&amp;L Summary</h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:13px;">
        <tr><td style="padding:6px 0;color:#57534e;">Invoices Raised</td><td style="text-align:right;font-weight:600;">${daily.invoiceCount} (${fmtInr(daily.totalInvoiceRevenue)} incl. GST)</td></tr>
        <tr><td style="padding:6px 0;color:#57534e;">Net Revenue (Excl. GST)</td><td style="text-align:right;font-weight:700;">${fmtInr(daily.netRevenueExclGst)}</td></tr>
        <tr><td style="padding:6px 0;color:#57534e;">Cost of Goods Sold (COGS)</td><td style="text-align:right;">${fmtInr(daily.cogs)}</td></tr>
        <tr><td style="padding:6px 0;color:#57534e;">Gross Profit</td><td style="text-align:right;font-weight:700;color:#15803d;">${fmtInr(daily.grossProfit)} (${daily.grossMarginPct.toFixed(1)}%)</td></tr>
        <tr><td style="padding:6px 0;color:#57534e;">Operating Expenses (Excl. GST)</td><td style="text-align:right;">${fmtInr(daily.operatingExpenses)}</td></tr>
        <tr style="border-top:2px solid #e7e5e4;"><td style="padding:8px 0;font-weight:700;">Net Operating Profit (Today)</td><td style="text-align:right;font-weight:700;font-size:15px;">${fmtInr(daily.netOperatingProfit)}</td></tr>
        <tr><td style="padding:4px 0;color:#57534e;">Month-to-Date Net Operating Profit</td><td style="text-align:right;font-weight:600;">${fmtInr(mtd.netOperatingProfit)} (Rev: ${fmtInr(mtd.netRevenueExclGst)})</td></tr>
      </table>

      <h2 style="font-size:14px;text-transform:uppercase;letter-spacing:0.05em;color:#9a3412;margin:20px 0 10px;">Today's Stock Movements (${stock.todaysMovements.length})</h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <thead>
          <tr style="background:#f5f5f4;text-align:left;font-size:11px;text-transform:uppercase;color:#57534e;">
            <th style="padding:6px 8px;">Item</th>
            <th style="padding:6px 8px;">Type</th>
            <th style="padding:6px 8px;text-align:right;">Delta</th>
            <th style="padding:6px 8px;text-align:right;">Balance</th>
          </tr>
        </thead>
        <tbody>${movementRows}</tbody>
      </table>

      <h2 style="font-size:14px;text-transform:uppercase;letter-spacing:0.05em;color:#9a3412;margin:20px 0 10px;">
        Stock Registry Snapshot · Valuation: ${fmtInr(stock.totalValuation)} · Low Stock: ${stock.lowStockCount}
      </h2>
      <table style="width:100%;border-collapse:collapse;">
        <thead>
          <tr style="background:#f5f5f4;text-align:left;font-size:11px;text-transform:uppercase;color:#57534e;">
            <th style="padding:6px 8px;">SKU</th>
            <th style="padding:6px 8px;">Item</th>
            <th style="padding:6px 8px;">Category</th>
            <th style="padding:6px 8px;text-align:right;">On Hand</th>
            <th style="padding:6px 8px;text-align:right;">Avg Cost</th>
            <th style="padding:6px 8px;text-align:right;">Value</th>
          </tr>
        </thead>
        <tbody>${stockTableRows}</tbody>
      </table>
    </div>
  </div>`;
}

export async function sendDayEndReportEmails(params: {
  recipients: string[];
  dateStr?: string;
}) {
  const data = await buildDayEndReportData(params.dateStr);
  const html = renderDayEndEmailHtml(data);
  const subject = `Parampara India Day-End Report (${data.reportDate}) — Net Op Profit: ${fmtInr(data.daily.netOperatingProfit)} | Stock: ${fmtInr(data.stock.totalValuation)}`;

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || 465);

  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.DAY_END_REPORT_FROM ||
    (smtpUser ? `Parampara CRM <${smtpUser}>` : "Parampara CRM <reports@paramparaindia.in>");

  let emailSent = false;
  let provider: "smtp" | "resend" | "n8n" | "none" = "none";

  if (smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
    await transporter.sendMail({
      from: fromEmail,
      to: params.recipients.join(", "),
      subject,
      html,
    });
    emailSent = true;
    provider = "smtp";
  } else if (resendKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: params.recipients,
        subject,
        html,
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Resend API error (${res.status}): ${errText}`);
    }
    emailSent = true;
    provider = "resend";
  } else if (process.env.N8N_WEBHOOK_URL) {
    await triggerN8nWorkflow("day_end_report", {
      recipients: params.recipients,
      subject,
      html,
      report: data,
    });
    emailSent = true;
    provider = "n8n";
  }

  return {
    emailSent,
    provider,
    recipients: params.recipients,
    subject,
    reportDate: data.reportDate,
    summary: {
      dailyNetOpProfit: data.daily.netOperatingProfit,
      stockValuation: data.stock.totalValuation,
      lowStockCount: data.stock.lowStockCount,
    },
  };
}
