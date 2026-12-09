"use client";

import * as React from "react";
import { Download, Info, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface ProfitabilityData {
  period: { startDate: string | null; endDate: string | null };
  kpis: {
    totalInvoiceRevenue: number;
    netRevenueExclGst: number;
    gstCollected: number;
    cogs: number;
    grossProfit: number;
    grossMarginPct: number;
    operatingExpenses: number;
    netOperatingProfit: number;
    inventoryValuation: number;
    vendorOutstandingBalance: number;
    cashPaymentsMade: number;
    purchaseCommitments: number;
    invoiceCount: number;
  };
  reports: {
    monthlyPnl: Array<{
      period: string;
      invoiceTotal: number;
      netRevenue: number;
      cogs: number;
      grossProfit: number;
      grossMarginPct: number;
      operatingExpenses: number;
      netOperatingProfit: number;
    }>;
    yearlyPnl: Array<{
      period: string;
      invoiceTotal: number;
      netRevenue: number;
      cogs: number;
      grossProfit: number;
      grossMarginPct: number;
      operatingExpenses: number;
      netOperatingProfit: number;
    }>;
    productProfitability: Array<{
      product: string;
      units: number;
      netRevenue: number;
      cogs: number;
      grossProfit: number;
      marginPct: number;
    }>;
    modelProfitability: Array<{
      model: string;
      units: number;
      netRevenue: number;
      cogs: number;
      grossProfit: number;
      marginPct: number;
    }>;
    vendorPurchases: Array<{
      vendorId: string;
      vendorName: string;
      billsCount: number;
      exclGst: number;
      gst: number;
      totalBilled: number;
      paid: number;
      outstanding: number;
      overdue: number;
    }>;
    inventoryValuation: Array<{
      category: string;
      skus: number;
      units: number;
      valuation: number;
    }>;
    expenseCategories: Array<{
      category: string;
      count: number;
      amountExclGst: number;
      gstAmount: number;
      total: number;
    }>;
    vendorPayables: Array<{
      vendorId: string;
      vendorName: string;
      billsCount: number;
      totalBilled: number;
      paid: number;
      outstanding: number;
      overdue: number;
    }>;
  };
}

function fmtInr(v: number) {
  return `₹${Math.round(v).toLocaleString("en-IN")}`;
}

export function ProfitabilityDashboard({ initialData }: { initialData: ProfitabilityData }) {
  const [data, setData] = React.useState<ProfitabilityData>(initialData);
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [reportEmails, setReportEmails] = React.useState("");
  const [sendingEmail, setSendingEmail] = React.useState(false);
  const [activeReport, setActiveReport] = React.useState<
    | "monthly"
    | "yearly"
    | "product"
    | "model"
    | "vendor-purchase"
    | "inventory"
    | "expense-cat"
    | "vendor-payable"
  >("monthly");

  const applyFilter = async (s = startDate, e = endDate) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (s) qs.set("startDate", s);
      if (e) qs.set("endDate", e);
      const res = await fetch(`/api/analytics/profitability?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json.data);
      } else {
        toast.error("Failed to refresh profitability report");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleSendDayEndReport = async () => {
    setSendingEmail(true);
    try {
      const recipients = reportEmails
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean);

      const res = await fetch("/api/reports/day-end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(recipients.length > 0 ? { recipients } : {}),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to send day-end report");
        return;
      }
      toast.success(
        `Day-end report sent to ${json.data?.recipients?.join(", ")} via ${json.data?.provider}`
      );
    } catch {
      toast.error("Network error sending day-end report");
    } finally {
      setSendingEmail(false);
    }
  };

  const { kpis, reports } = data;

  return (
    <div className="space-y-6">
      {/* Period Filter & Day-End Email */}
      <Card>
        <CardContent className="flex flex-col gap-4 pt-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <Label className="text-xs">From Date</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-40"
                />
              </div>
              <div>
                <Label className="text-xs">To Date</Label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-40"
                />
              </div>
              <Button
                size="sm"
                disabled={loading}
                onClick={() => applyFilter(startDate, endDate)}
              >
                {loading ? "Updating..." : "Apply Period"}
              </Button>
              {(startDate || endDate) && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setStartDate("");
                    setEndDate("");
                    applyFilter("", "");
                  }}
                >
                  All Time
                </Button>
              )}
            </div>
            <div className="text-xs text-muted-foreground">
              Reporting Period:{" "}
              <span className="font-semibold text-foreground">
                {data.period.startDate || "Inception"} → {data.period.endDate || "Present"}
              </span>{" "}
              · Based on {kpis.invoiceCount} posted (non-cancelled) invoices
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <div className="flex flex-1 flex-wrap items-center gap-2 min-w-[260px]">
              <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
              <Input
                value={reportEmails}
                onChange={(e) => setReportEmails(e.target.value)}
                placeholder="Day-end report emails (comma-separated, or leave blank for default CRM emails)"
                className="max-w-lg"
              />
            </div>
            <Button
              size="sm"
              variant="secondary"
              disabled={sendingEmail}
              onClick={handleSendDayEndReport}
            >
              {sendingEmail ? "Sending..." : "Send Day-End P&L & Stock Email"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
        <div>
          <span className="font-semibold">Calculation Methodology:</span> Accrual
          invoice-based revenue excluding GST; COGS uses historical weighted-average cost
          captured at time of sale; recoverable input GST, drafts, cancelled invoices,
          recurring templates, and vendor bill payments are excluded from P&amp;L
          expenses. Net Operating Profit excludes finance costs, depreciation, and income
          taxes.
        </div>
      </div>

      {/* Primary P&L KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Net Revenue (Excl. GST)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-2xl font-bold">
              {fmtInr(kpis.netRevenueExclGst)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Invoice Total (incl. GST): {fmtInr(kpis.totalInvoiceRevenue)} · GST:{" "}
              {fmtInr(kpis.gstCollected)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Cost of Goods Sold (COGS)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-2xl font-bold text-orange-700">
              {fmtInr(kpis.cogs)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Historical cost of finished stoves sold
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Gross Profit &amp; Margin
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-emerald-700">
                {fmtInr(kpis.grossProfit)}
              </span>
              <Badge variant="secondary" className="font-mono text-xs">
                {kpis.grossMarginPct.toFixed(1)}%
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Operating Expenses: {fmtInr(kpis.operatingExpenses)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Net Operating Profit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`font-mono text-2xl font-bold ${
                kpis.netOperatingProfit >= 0 ? "text-emerald-700" : "text-destructive"
              }`}
            >
              {fmtInr(kpis.netOperatingProfit)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Gross Profit − Operating Expenses
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Balance Sheet & Cash Indicators */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="pb-1.5">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Inventory Valuation
            </CardTitle>
          </CardHeader>
          <CardContent className="font-mono text-lg font-bold">
            {fmtInr(kpis.inventoryValuation)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1.5">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Vendor Outstanding
            </CardTitle>
          </CardHeader>
          <CardContent className="font-mono text-lg font-bold text-orange-700">
            {fmtInr(kpis.vendorOutstandingBalance)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1.5">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Cash Payments Made
            </CardTitle>
          </CardHeader>
          <CardContent className="font-mono text-lg font-bold">
            {fmtInr(kpis.cashPaymentsMade)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1.5">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Purchase Commitments
            </CardTitle>
          </CardHeader>
          <CardContent className="font-mono text-lg font-bold text-blue-700">
            {fmtInr(kpis.purchaseCommitments)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1.5">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Customer Outstanding
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Not tracked (invoice-based revenue policy)
          </CardContent>
        </Card>
      </div>

      {/* 8 Reports Switcher */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["monthly", "1. Monthly P&L"],
            ["yearly", "2. Yearly P&L"],
            ["product", "3. Product-wise Profit"],
            ["model", "4. Model-wise Profit"],
            ["vendor-purchase", "5. Vendor Purchases"],
            ["inventory", "6. Inventory Valuation"],
            ["expense-cat", "7. Expense Categories"],
            ["vendor-payable", "8. Vendor Payables"],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            size="sm"
            variant={activeReport === key ? "default" : "outline"}
            onClick={() => setActiveReport(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      {(activeReport === "monthly" || activeReport === "yearly") && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {activeReport === "monthly" ? "Monthly P&L Statement" : "Yearly P&L Statement"}
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Period</TableHead>
                  <TableHead className="text-right">Invoice Total</TableHead>
                  <TableHead className="text-right">Net Rev (Ex-GST)</TableHead>
                  <TableHead className="text-right">COGS</TableHead>
                  <TableHead className="text-right">Gross Profit</TableHead>
                  <TableHead className="text-right">Margin</TableHead>
                  <TableHead className="text-right">OpEx</TableHead>
                  <TableHead className="text-right">Net Operating Profit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(activeReport === "monthly" ? reports.monthlyPnl : reports.yearlyPnl).map(
                  (r) => (
                    <TableRow key={r.period}>
                      <TableCell className="font-mono font-medium">{r.period}</TableCell>
                      <TableCell className="text-right font-mono">
                        {fmtInr(r.invoiceTotal)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {fmtInr(r.netRevenue)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-orange-700">
                        {fmtInr(r.cogs)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-emerald-700">
                        {fmtInr(r.grossProfit)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs">
                        {r.grossMarginPct.toFixed(1)}%
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {fmtInr(r.operatingExpenses)}
                      </TableCell>
                      <TableCell
                        className={`text-right font-mono font-bold ${
                          r.netOperatingProfit >= 0 ? "text-emerald-700" : "text-destructive"
                        }`}
                      >
                        {fmtInr(r.netOperatingProfit)}
                      </TableCell>
                    </TableRow>
                  )
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {(activeReport === "product" || activeReport === "model") && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {activeReport === "product"
                ? "Product-wise Profitability"
                : "Model-wise Profitability (W1 – W8)"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{activeReport === "product" ? "Product" : "Model"}</TableHead>
                  <TableHead className="text-right">Units Sold</TableHead>
                  <TableHead className="text-right">Net Rev (Ex-GST)</TableHead>
                  <TableHead className="text-right">COGS</TableHead>
                  <TableHead className="text-right">Gross Profit</TableHead>
                  <TableHead className="text-right">Margin %</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(activeReport === "product"
                  ? reports.productProfitability
                  : reports.modelProfitability
                ).map((row) => {
                  const label = "product" in row ? row.product : row.model;
                  return (
                    <TableRow key={label}>
                      <TableCell className="font-medium">{label}</TableCell>
                      <TableCell className="text-right font-mono">{row.units}</TableCell>
                      <TableCell className="text-right font-mono">
                        {fmtInr(row.netRevenue)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-orange-700">
                        {fmtInr(row.cogs)}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold text-emerald-700">
                        {fmtInr(row.grossProfit)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {row.marginPct.toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {(activeReport === "vendor-purchase" || activeReport === "vendor-payable") && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {activeReport === "vendor-purchase"
                ? "Vendor Purchase Report"
                : "Vendor Payable Report"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vendor</TableHead>
                  <TableHead className="text-right">Bills</TableHead>
                  <TableHead className="text-right">Total Billed</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Overdue</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(activeReport === "vendor-purchase"
                  ? reports.vendorPurchases
                  : reports.vendorPayables
                ).map((v) => (
                  <TableRow key={v.vendorId}>
                    <TableCell className="font-medium">{v.vendorName}</TableCell>
                    <TableCell className="text-right font-mono">{v.billsCount}</TableCell>
                    <TableCell className="text-right font-mono">
                      {fmtInr(v.totalBilled)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-emerald-700">
                      {fmtInr(v.paid)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-destructive">
                      {fmtInr(v.overdue)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-orange-700">
                      {fmtInr(v.outstanding)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activeReport === "inventory" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Inventory Valuation by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">SKUs</TableHead>
                  <TableHead className="text-right">Units On Hand</TableHead>
                  <TableHead className="text-right">Valuation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.inventoryValuation.map((c) => (
                  <TableRow key={c.category}>
                    <TableCell className="font-medium">{c.category}</TableCell>
                    <TableCell className="text-right font-mono">{c.skus}</TableCell>
                    <TableCell className="text-right font-mono">{c.units}</TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      {fmtInr(c.valuation)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activeReport === "expense-cat" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Expense Category Report</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Entries</TableHead>
                  <TableHead className="text-right">Ex-GST</TableHead>
                  <TableHead className="text-right">GST</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.expenseCategories.map((c) => (
                  <TableRow key={c.category}>
                    <TableCell className="font-medium">{c.category}</TableCell>
                    <TableCell className="text-right font-mono">{c.count}</TableCell>
                    <TableCell className="text-right font-mono">
                      {fmtInr(c.amountExclGst)}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {fmtInr(c.gstAmount)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      {fmtInr(c.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
