"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Flame,
  IndianRupee,
  Layers,
  TrendingUp,
  Users,
} from "lucide-react";

export interface AnalyticsDashboardProps {
  kpis: {
    totalRevenue: number;
    currentMonthRevenue: number;
    totalInvoices: number;
    avgInvoiceValue: number;
    totalEnquiries: number;
    convertedEnquiries: number;
    conversionRate: number;
    wonLeadsCount: number;
    totalLeadsCount: number;
  };
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
    invoices: number;
  }>;
  topModels: Array<{
    model: string;
    units: number;
    revenue: number;
  }>;
  salesByChannel: Array<{
    channel: string;
    deals: number;
    revenue: number;
  }>;
  pipelineStages: Array<{
    status: string;
    count: number;
  }>;
  profitability?: {
    revenueExclGst: number;
    totalCogs: number;
    grossProfit: number;
    grossMarginPct: number;
    totalOperatingExpenses: number;
    netProfit: number;
    inventoryValuation: number;
    lowStockCount: number;
    totalProcurementSpend: number;
  };
}

function formatInrCompact(value: number) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

const CHANNEL_COLORS = ["#f97316", "#22d3ee", "#10b981", "#a855f7", "#eab308", "#64748b"];

export function AnalyticsDashboard({
  kpis,
  monthlyRevenue,
  topModels,
  salesByChannel,
  pipelineStages,
  profitability,
}: AnalyticsDashboardProps) {
  return (
    <div className="space-y-6 rounded-2xl border border-slate-800 bg-slate-950 p-5 text-slate-100 shadow-2xl md:p-7">
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-cyan-300">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
            Live CRM &amp; Invoice Telemetry
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white md:text-3xl">
            Parampara Revenue &amp; Pipeline Command
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Computed from raised invoices, invoice line items, enquiries, and CRM leads.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2.5 text-right">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Avg. Invoice Value
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold text-cyan-300">
            {formatInrCompact(kpis.avgInvoiceValue)}
          </p>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-orange-500 to-amber-400" />
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Total Revenue
            </p>
            <IndianRupee className="h-4 w-4 text-orange-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tracking-tight text-white">
            {formatInrCompact(kpis.totalRevenue)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Across <span className="font-semibold text-slate-200">{kpis.totalInvoices}</span> raised invoices
          </p>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-500" />
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              This Month&apos;s Revenue
            </p>
            <TrendingUp className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tracking-tight text-white">
            {formatInrCompact(kpis.currentMonthRevenue)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Invoices raised in current month
          </p>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-emerald-400 to-teal-500" />
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Enquiry Conversion
            </p>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tracking-tight text-white">
            {kpis.conversionRate.toFixed(1)}%
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            <span className="font-semibold text-emerald-300">{kpis.convertedEnquiries}</span> of{" "}
            {kpis.totalEnquiries} enquiries linked to leads
          </p>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-500" />
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Won Deals / Leads
            </p>
            <Users className="h-4 w-4 text-purple-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tracking-tight text-white">
            {kpis.wonLeadsCount}{" "}
            <span className="text-base font-normal text-slate-500">
              / {kpis.totalLeadsCount}
            </span>
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Active &amp; closed CRM pipeline leads
          </p>
        </div>
      </div>

      {/* Charts Row 1: Monthly Revenue + Top-Selling Models */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                Monthly Revenue Trend
              </h2>
              <p className="text-xs text-slate-400">
                Sum of raised invoices by issue month
              </p>
            </div>
            <Layers className="h-4 w-4 text-cyan-400" />
          </div>
          {monthlyRevenue.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              No invoices raised yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyRevenue}>
                  <defs>
                    <linearGradient id="revGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={12}
                    tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      color: "#f8fafc",
                    }}
                    formatter={(val) => [formatInrCompact(Number(val)), "Revenue"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#22d3ee"
                    strokeWidth={2.5}
                    fill="url(#revGlow)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                Top-Selling Models
              </h2>
              <p className="text-xs text-slate-400">
                Units &amp; revenue from invoice line items
              </p>
            </div>
            <Flame className="h-4 w-4 text-orange-400" />
          </div>
          {topModels.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              No invoice line items recorded yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topModels} layout="vertical" margin={{ left: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    type="number"
                    stroke="#94a3b8"
                    fontSize={12}
                    tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
                  />
                  <YAxis
                    type="category"
                    dataKey="model"
                    stroke="#e2e8f0"
                    fontSize={12}
                    width={56}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      color: "#f8fafc",
                    }}
                    formatter={(val, _name, item) => [
                      `${formatInrCompact(Number(val))} (${item.payload.units} units)`,
                      "Revenue",
                    ]}
                  />
                  <Bar dataKey="revenue" fill="#f97316" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2: Sales by Channel + Pipeline Stages */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            Sales by Channel (Won Leads)
          </h2>
          <p className="mb-4 text-xs text-slate-400">
            Recorded sales channel or lead source for WON deals
          </p>
          {salesByChannel.length === 0 ? (
            <div className="flex h-56 items-center justify-center text-sm text-slate-500">
              No WON leads recorded yet.
            </div>
          ) : (
            <div className="grid items-center gap-4 sm:grid-cols-2">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={salesByChannel}
                      dataKey="deals"
                      nameKey="channel"
                      innerRadius={44}
                      outerRadius={74}
                      paddingAngle={3}
                    >
                      {salesByChannel.map((entry, idx) => (
                        <Cell
                          key={entry.channel}
                          fill={CHANNEL_COLORS[idx % CHANNEL_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderColor: "#334155",
                        borderRadius: "8px",
                        color: "#f8fafc",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="space-y-2 text-xs">
                {salesByChannel.map((item, idx) => (
                  <li
                    key={item.channel}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2"
                  >
                    <span className="flex items-center gap-2 font-medium text-slate-200">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            CHANNEL_COLORS[idx % CHANNEL_COLORS.length],
                        }}
                      />
                      {item.channel}
                    </span>
                    <span className="font-mono text-slate-300">
                      {item.deals} · {formatInrCompact(item.revenue)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-7">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            CRM Lead Pipeline Breakdown
          </h2>
          <p className="mb-4 text-xs text-slate-400">
            Current distribution across all pipeline stages
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {pipelineStages.map((stage) => (
              <div
                key={stage.status}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {stage.status.replace(/_/g, " ")}
                </p>
                <p className="mt-1.5 font-mono text-2xl font-bold text-white">
                  {stage.count}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {profitability && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                Profitability, COGS &amp; Inventory Valuation
              </h2>
              <p className="text-xs text-slate-400">
                Computed on ex-GST revenue minus moving-average COGS and operating expenses
              </p>
            </div>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-mono font-semibold text-emerald-300">
              Gross Margin: {profitability.grossMarginPct.toFixed(1)}%
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Revenue (Ex-GST)
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-white">
                {formatInrCompact(profitability.revenueExclGst)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                COGS: {formatInrCompact(profitability.totalCogs)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Gross Profit
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-400">
                {formatInrCompact(profitability.grossProfit)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                OpEx: {formatInrCompact(profitability.totalOperatingExpenses)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Net Profit (Ex-GST)
              </p>
              <p
                className={`mt-1.5 font-mono text-2xl font-bold ${
                  profitability.netProfit >= 0 ? "text-cyan-300" : "text-rose-400"
                }`}
              >
                {formatInrCompact(profitability.netProfit)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Procurement: {formatInrCompact(profitability.totalProcurementSpend)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Inventory Valuation
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-amber-300">
                {formatInrCompact(profitability.inventoryValuation)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Low-stock items:{" "}
                <span className="font-semibold text-slate-200">
                  {profitability.lowStockCount}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
