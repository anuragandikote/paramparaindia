"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { toast } from "sonner";
import { Wallet, IndianRupee, CalendarClock, History, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface BillDueRow {
  id: string;
  vendorId: string;
  vendorName: string;
  supplierInvoiceNumber: string;
  invoiceDate: string;
  dueDate: string | null;
  billTotal: number;
  paidAmount: number;
  outstandingAmount: number;
  status: "UNPAID" | "PARTIALLY_PAID" | "OVERDUE";
  isOverdue: boolean;
  dueIn7Days: boolean;
  dueIn30Days: boolean;
}

interface VendorOutstandingRow {
  id: string;
  name: string;
  totalBilled: number;
  totalPaid: number;
  outstanding: number;
  overdueAmount: number;
  unallocatedAdvance: number;
}

interface PaymentRecord {
  id: string;
  vendorId: string;
  paymentDate: string;
  amount: string | number;
  unallocatedAmount: string | number;
  paymentMethod: string;
  referenceNumber: string | null;
  notes: string | null;
  vendor: { id: string; name: string };
  allocations: Array<{
    allocatedAmount: string | number;
    purchaseBill: { id: string; supplierInvoiceNumber: string };
  }>;
}

interface ReportsSummary {
  totalOutstandingPayable: number;
  overduePayable: number;
  dueNext7Days: number;
  dueNext30Days: number;
  totalUnallocatedAdvances: number;
}

export function VendorPaymentsManager() {
  const [tab, setTab] = React.useState<
    "entry" | "outstanding" | "due" | "history" | "ledger"
  >("entry");
  const [dueFilter, setDueFilter] = React.useState<"ALL" | "OVERDUE" | "7D" | "30D">("ALL");

  const [summary, setSummary] = React.useState<ReportsSummary | null>(null);
  const [vendorOutstanding, setVendorOutstanding] = React.useState<
    VendorOutstandingRow[]
  >([]);
  const [billsDue, setBillsDue] = React.useState<BillDueRow[]>([]);
  const [payments, setPayments] = React.useState<PaymentRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);

  // Payment entry state
  const [vendorId, setVendorId] = React.useState("");
  const [paymentDate, setPaymentDate] = React.useState(() =>
    format(new Date(), "yyyy-MM-dd")
  );
  const [amount, setAmount] = React.useState("");
  const [paymentMethod, setPaymentMethod] = React.useState("BANK_TRANSFER");
  const [referenceNumber, setReferenceNumber] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [allocationsMap, setAllocationsMap] = React.useState<Record<string, string>>({});

  // Vendor ledger selector
  const [ledgerVendorId, setLedgerVendorId] = React.useState("");
  const [ledgerData, setLedgerData] = React.useState<{
    purchaseBills: Array<{
      id: string;
      supplierInvoiceNumber: string;
      invoiceDate: string;
      billTotal: string | number;
      status: string;
    }>;
    payments: PaymentRecord[];
  } | null>(null);

  const loadAll = React.useCallback(async () => {
    setLoading(true);
    try {
      const [rRes, pRes] = await Promise.all([
        fetch("/api/vendor-payments/reports"),
        fetch("/api/vendor-payments"),
      ]);
      const [rJson, pJson] = await Promise.all([rRes.json(), pRes.json()]);
      if (rJson.success) {
        setSummary(rJson.data?.summary || null);
        setVendorOutstanding(rJson.data?.vendorOutstanding || []);
        setBillsDue(rJson.data?.billsDue || []);
      }
      if (pJson.success) {
        setPayments(pJson.data || []);
      }
    } catch {
      toast.error("Failed to load vendor payment data");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadAll();
  }, [loadAll]);

  React.useEffect(() => {
    if (!ledgerVendorId) {
      setLedgerData(null);
      return;
    }
    fetch(`/api/vendors/${ledgerVendorId}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setLedgerData(json.data);
      })
      .catch(() => {});
  }, [ledgerVendorId]);

  const vendorOpenBills = React.useMemo(
    () => billsDue.filter((b) => b.vendorId === vendorId),
    [billsDue, vendorId]
  );

  const totalAllocated = React.useMemo(
    () =>
      Object.values(allocationsMap).reduce((s, val) => s + (Number(val) || 0), 0),
    [allocationsMap]
  );

  const numAmount = Number(amount) || 0;
  const unallocatedAdvance = Math.max(0, numAmount - totalAllocated);

  const handleAutoAllocate = () => {
    let remaining = numAmount;
    const next: Record<string, string> = {};
    for (const bill of vendorOpenBills) {
      if (remaining <= 0) break;
      const take = Math.min(remaining, bill.outstandingAmount);
      if (take > 0) {
        next[bill.id] = take.toFixed(2);
        remaining = Number((remaining - take).toFixed(2));
      }
    }
    setAllocationsMap(next);
  };

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorId) {
      toast.error("Select a vendor");
      return;
    }
    if (numAmount <= 0) {
      toast.error("Enter a valid payment amount");
      return;
    }
    if (totalAllocated > numAmount + 0.001) {
      toast.error("Total allocated cannot exceed payment amount");
      return;
    }

    const allocations = Object.entries(allocationsMap)
      .map(([purchaseBillId, val]) => ({
        purchaseBillId,
        allocatedAmount: Number(val) || 0,
      }))
      .filter((a) => a.allocatedAmount > 0);

    setSubmitting(true);
    try {
      const res = await fetch("/api/vendor-payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId,
          paymentDate,
          amount: numAmount,
          paymentMethod,
          referenceNumber: referenceNumber.trim() || null,
          notes: notes.trim() || null,
          allocations,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to record payment");
        return;
      }
      toast.success("Vendor payment recorded and balances updated");
      setAmount("");
      setReferenceNumber("");
      setNotes("");
      setAllocationsMap({});
      await loadAll();
    } catch {
      toast.error("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredBillsDue = React.useMemo(() => {
    return billsDue.filter((b) => {
      if (dueFilter === "OVERDUE") return b.isOverdue;
      if (dueFilter === "7D") return b.dueIn7Days;
      if (dueFilter === "30D") return b.dueIn30Days;
      return true;
    });
  }, [billsDue, dueFilter]);

  const ledgerEntries = React.useMemo(() => {
    if (!ledgerData) return [];
    const rows = [
      ...ledgerData.purchaseBills
        .filter((b) => b.status !== "DRAFT" && b.status !== "CANCELLED")
        .map((b) => ({
          id: `bill-${b.id}`,
          date: b.invoiceDate,
          type: "BILL",
          ref: b.supplierInvoiceNumber,
          billed: Number(b.billTotal),
          paid: 0,
        })),
      ...ledgerData.payments.map((p) => ({
        id: `pay-${p.id}`,
        date: p.paymentDate,
        type: "PAYMENT",
        ref: p.referenceNumber || p.paymentMethod,
        billed: 0,
        paid: Number(p.amount),
      })),
    ].sort((a, b) => a.date.localeCompare(b.date));

    let running = 0;
    return rows.map((r) => {
      running += r.billed - r.paid;
      return { ...r, balance: running };
    });
  }, [ledgerData]);

  return (
    <div className="space-y-6">
      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Outstanding Payable
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-bold text-orange-700">
              ₹{Math.round(summary.totalOutstandingPayable).toLocaleString("en-IN")}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Overdue Payable
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-bold text-destructive">
              ₹{Math.round(summary.overduePayable).toLocaleString("en-IN")}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Due in Next 7 Days
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-bold">
              ₹{Math.round(summary.dueNext7Days).toLocaleString("en-IN")}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Unallocated Advances
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-bold text-blue-700">
              ₹{Math.round(summary.totalUnallocatedAdvances).toLocaleString("en-IN")}
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={tab === "entry" ? "default" : "outline"}
          onClick={() => setTab("entry")}
        >
          <Wallet className="mr-1.5 h-4 w-4" />
          Record Payment
        </Button>
        <Button
          size="sm"
          variant={tab === "outstanding" ? "default" : "outline"}
          onClick={() => setTab("outstanding")}
        >
          <IndianRupee className="mr-1.5 h-4 w-4" />
          Vendor-wise Outstanding
        </Button>
        <Button
          size="sm"
          variant={tab === "due" ? "default" : "outline"}
          onClick={() => setTab("due")}
        >
          <CalendarClock className="mr-1.5 h-4 w-4" />
          Bills Due ({billsDue.length})
        </Button>
        <Button
          size="sm"
          variant={tab === "history" ? "default" : "outline"}
          onClick={() => setTab("history")}
        >
          <History className="mr-1.5 h-4 w-4" />
          Payment History
        </Button>
        <Button
          size="sm"
          variant={tab === "ledger" ? "default" : "outline"}
          onClick={() => setTab("ledger")}
        >
          <BookOpen className="mr-1.5 h-4 w-4" />
          Vendor Ledger
        </Button>
      </div>

      {tab === "entry" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Record Vendor Payment &amp; Allocate to Purchase Bills
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSavePayment} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <Label>Vendor *</Label>
                  <Select
                    value={vendorId}
                    onValueChange={(v) => {
                      setVendorId(v);
                      setAllocationsMap({});
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select vendor..." />
                    </SelectTrigger>
                    <SelectContent>
                      {vendorOutstanding.map((v) => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.name} (Due: ₹{Math.round(v.outstanding).toLocaleString("en-IN")})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Payment Date *</Label>
                  <Input
                    type="date"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label>Payment Amount (₹) *</Label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label>Payment Method</Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                      <SelectItem value="UPI">UPI</SelectItem>
                      <SelectItem value="CASH">Cash</SelectItem>
                      <SelectItem value="CHEQUE">Cheque</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Reference / UTR #</Label>
                  <Input
                    value={referenceNumber}
                    onChange={(e) => setReferenceNumber(e.target.value)}
                    placeholder="UTR / Cheque / Receipt #"
                  />
                </div>
              </div>

              {vendorId && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>
                      Outstanding Bills for Selected Vendor ({vendorOpenBills.length})
                    </Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={numAmount <= 0 || vendorOpenBills.length === 0}
                      onClick={handleAutoAllocate}
                    >
                      Auto-Allocate FIFO
                    </Button>
                  </div>

                  {vendorOpenBills.length === 0 ? (
                    <p className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
                      No open purchase bills for this vendor. Saving will record an
                      unallocated vendor advance.
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Supplier Inv #</TableHead>
                          <TableHead>Bill Date</TableHead>
                          <TableHead>Due Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Outstanding</TableHead>
                          <TableHead className="w-40 text-right">Allocate (₹)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {vendorOpenBills.map((b) => (
                          <TableRow key={b.id}>
                            <TableCell className="font-mono font-medium">
                              {b.supplierInvoiceNumber}
                            </TableCell>
                            <TableCell>{b.invoiceDate}</TableCell>
                            <TableCell>{b.dueDate || "—"}</TableCell>
                            <TableCell>
                              <Badge
                                variant={b.isOverdue ? "destructive" : "secondary"}
                                className="text-[10px]"
                              >
                                {b.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-mono font-semibold">
                              ₹{b.outstandingAmount.toLocaleString("en-IN")}
                            </TableCell>
                            <TableCell className="text-right">
                              <Input
                                type="number"
                                min="0"
                                max={b.outstandingAmount}
                                step="0.01"
                                value={allocationsMap[b.id] || ""}
                                placeholder="0.00"
                                onChange={(e) =>
                                  setAllocationsMap((p) => ({
                                    ...p,
                                    [b.id]: e.target.value,
                                  }))
                                }
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>
              )}

              <div className="grid gap-3 rounded-lg border bg-muted/40 p-3 text-sm sm:grid-cols-3">
                <div>
                  <span className="text-xs text-muted-foreground">Payment Amount: </span>
                  <span className="font-mono font-bold">
                    ₹{numAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Allocated to Bills: </span>
                  <span className="font-mono font-semibold text-emerald-700">
                    ₹{totalAllocated.toLocaleString("en-IN")}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">
                    Unallocated Advance:{" "}
                  </span>
                  <span className="font-mono font-semibold text-blue-700">
                    ₹{unallocatedAdvance.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Payment notes (optional)"
                  className="max-w-md"
                />
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Saving..." : "Save Payment"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "outstanding" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Vendor-wise Outstanding Report</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Loading...</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor</TableHead>
                    <TableHead className="text-right">Total Billed</TableHead>
                    <TableHead className="text-right">Total Paid</TableHead>
                    <TableHead className="text-right">Advance</TableHead>
                    <TableHead className="text-right">Overdue</TableHead>
                    <TableHead className="text-right">Outstanding Payable</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendorOutstanding.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell className="font-medium">
                        <Link
                          href={`/admin/vendors/${v.id}`}
                          className="hover:underline text-primary"
                        >
                          {v.name}
                        </Link>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ₹{Math.round(v.totalBilled).toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right font-mono text-emerald-700">
                        ₹{Math.round(v.totalPaid).toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right font-mono text-blue-700">
                        ₹{Math.round(v.unallocatedAdvance).toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right font-mono text-destructive">
                        ₹{Math.round(v.overdueAmount).toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right font-mono font-bold text-orange-700">
                        ₹{Math.round(v.outstanding).toLocaleString("en-IN")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "due" && (
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">
              Bills Due &amp; Upcoming Obligations ({filteredBillsDue.length})
            </CardTitle>
            <div className="flex gap-2">
              {(
                [
                  ["ALL", "All Open"],
                  ["OVERDUE", "Overdue"],
                  ["7D", "Due ≤ 7 Days"],
                  ["30D", "Due ≤ 30 Days"],
                ] as const
              ).map(([k, label]) => (
                <Button
                  key={k}
                  size="sm"
                  variant={dueFilter === k ? "default" : "outline"}
                  onClick={() => setDueFilter(k)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier Inv #</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Bill Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Bill Total</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBillsDue.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-mono font-medium">
                      {b.supplierInvoiceNumber}
                    </TableCell>
                    <TableCell>{b.vendorName}</TableCell>
                    <TableCell>{b.invoiceDate}</TableCell>
                    <TableCell>{b.dueDate || "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={b.isOverdue ? "destructive" : "secondary"}
                        className="text-[10px]"
                      >
                        {b.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ₹{b.billTotal.toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right font-mono text-emerald-700">
                      ₹{b.paidAmount.toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-orange-700">
                      ₹{b.outstandingAmount.toLocaleString("en-IN")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === "history" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payment History ({payments.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Allocated Bills</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Unallocated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.paymentDate}</TableCell>
                    <TableCell className="font-medium">{p.vendor.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px]">
                        {p.paymentMethod.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {p.referenceNumber || "—"}
                    </TableCell>
                    <TableCell className="text-xs">
                      {p.allocations.length === 0
                        ? "Advance"
                        : p.allocations
                            .map(
                              (a) =>
                                `${a.purchaseBill.supplierInvoiceNumber} (₹${Number(a.allocatedAmount).toLocaleString("en-IN")})`
                            )
                            .join(", ")}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      ₹{Number(p.amount).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right font-mono text-blue-700">
                      ₹{Number(p.unallocatedAmount).toLocaleString("en-IN")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === "ledger" && (
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">Vendor Payable Ledger</CardTitle>
            <Select value={ledgerVendorId} onValueChange={setLedgerVendorId}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Select vendor..." />
              </SelectTrigger>
              <SelectContent>
                {vendorOutstanding.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            {!ledgerVendorId ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Select a vendor to view their chronological bill and payment ledger.
              </p>
            ) : ledgerEntries.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No posted bills or payments for this vendor.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead className="text-right">Billed (+)</TableHead>
                    <TableHead className="text-right">Paid (-)</TableHead>
                    <TableHead className="text-right">Running Payable</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ledgerEntries.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.date}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-[10px]">
                          {row.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{row.ref}</TableCell>
                      <TableCell className="text-right font-mono">
                        {row.billed > 0 ? `₹${row.billed.toLocaleString("en-IN")}` : "—"}
                      </TableCell>
                      <TableCell className="text-right font-mono text-emerald-700">
                        {row.paid > 0 ? `₹${row.paid.toLocaleString("en-IN")}` : "—"}
                      </TableCell>
                      <TableCell className="text-right font-mono font-bold">
                        ₹{row.balance.toLocaleString("en-IN")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
