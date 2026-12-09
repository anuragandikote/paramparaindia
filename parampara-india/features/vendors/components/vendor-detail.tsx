"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { toast } from "sonner";
import { ArrowLeft, IndianRupee, Wallet } from "lucide-react";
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

interface VendorDetailData {
  id: string;
  name: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  gstin: string | null;
  address: string | null;
  city: string | null;
  state: string;
  paymentTerms: string | null;
  notes: string | null;
  isActive: boolean;
  summary: {
    totalPurchaseValue: number;
    totalAmountPaid: number;
    outstandingPayable: number;
    unallocatedAdvance: number;
  };
  purchaseBills: Array<{
    id: string;
    supplierInvoiceNumber: string;
    invoiceDate: string;
    dueDate: string | null;
    billTotal: string | number;
    paidAmount: string | number;
    outstandingAmount: string | number;
    status: string;
  }>;
  payments: Array<{
    id: string;
    paymentDate: string;
    amount: string | number;
    unallocatedAmount: string | number;
    paymentMethod: string;
    referenceNumber: string | null;
    notes: string | null;
    allocations: Array<{
      allocatedAmount: string | number;
      purchaseBill: { supplierInvoiceNumber: string };
    }>;
  }>;
}

export function VendorDetail({ vendorId }: { vendorId: string }) {
  const [vendor, setVendor] = React.useState<VendorDetailData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);

  const [paymentDate, setPaymentDate] = React.useState(() =>
    format(new Date(), "yyyy-MM-dd")
  );
  const [amount, setAmount] = React.useState("");
  const [paymentMethod, setPaymentMethod] = React.useState("BANK_TRANSFER");
  const [referenceNumber, setReferenceNumber] = React.useState("");
  const [selectedBillId, setSelectedBillId] = React.useState("ADVANCE");
  const [notes, setNotes] = React.useState("");

  const loadVendor = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/vendors/${vendorId}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setVendor(json.data);
      } else {
        toast.error(json.error?.message || "Vendor not found");
      }
    } catch {
      toast.error("Failed to load vendor details");
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  React.useEffect(() => {
    loadVendor();
  }, [loadVendor]);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      toast.error("Enter a valid payment amount");
      return;
    }

    const allocations =
      selectedBillId !== "ADVANCE"
        ? [{ purchaseBillId: selectedBillId, allocatedAmount: numAmount }]
        : [];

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
          referenceNumber: referenceNumber || null,
          notes: notes || null,
          allocations,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to record payment");
        return;
      }
      toast.success("Vendor payment recorded");
      setAmount("");
      setReferenceNumber("");
      setNotes("");
      setSelectedBillId("ADVANCE");
      await loadVendor();
    } catch {
      toast.error("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        Loading vendor profile...
      </p>
    );
  }

  if (!vendor) {
    return (
      <div className="space-y-4">
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/vendors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Vendors
          </Link>
        </Button>
        <p className="text-sm text-muted-foreground">Vendor not found.</p>
      </div>
    );
  }

  const openBills = vendor.purchaseBills.filter(
    (b) =>
      (b.status === "POSTED" || b.status === "PARTIALLY_PAID") &&
      Number(b.outstandingAmount) > 0
  );

  const ledger = [
    ...vendor.purchaseBills
      .filter((b) => b.status !== "DRAFT")
      .map((b) => ({
        id: `bill-${b.id}`,
        date: b.invoiceDate,
        type: "PURCHASE BILL",
        ref: b.supplierInvoiceNumber,
        status: b.status,
        debit: 0,
        credit: Number(b.billTotal),
      })),
    ...vendor.payments.map((p) => ({
      id: `pay-${p.id}`,
      date: p.paymentDate,
      type: "PAYMENT",
      ref: p.referenceNumber || p.paymentMethod,
      status: Number(p.unallocatedAmount) > 0 ? "ADVANCE / PARTIAL" : "ALLOCATED",
      debit: Number(p.amount),
      credit: 0,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
            <Link href="/admin/vendors">
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              All Vendors
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">{vendor.name}</h1>
          <p className="text-sm text-muted-foreground">
            {[
              vendor.contactPerson,
              vendor.phone,
              vendor.email,
              vendor.gstin ? `GSTIN: ${vendor.gstin}` : null,
              vendor.city ? `${vendor.city}, ${vendor.state}` : vendor.state,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/purchase-bills">New Purchase Bill</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Purchase Value
            </CardTitle>
          </CardHeader>
          <CardContent className="font-mono text-2xl font-bold">
            ₹{Math.round(vendor.summary.totalPurchaseValue).toLocaleString("en-IN")}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Amount Paid
            </CardTitle>
          </CardHeader>
          <CardContent className="font-mono text-2xl font-bold text-emerald-700">
            ₹{Math.round(vendor.summary.totalAmountPaid).toLocaleString("en-IN")}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Outstanding Payable
            </CardTitle>
          </CardHeader>
          <CardContent className="font-mono text-2xl font-bold text-orange-700">
            ₹{Math.round(vendor.summary.outstandingPayable).toLocaleString("en-IN")}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Unallocated Advance
            </CardTitle>
          </CardHeader>
          <CardContent className="font-mono text-2xl font-bold text-blue-700">
            ₹{Math.round(vendor.summary.unallocatedAdvance).toLocaleString("en-IN")}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Wallet className="h-4 w-4 text-orange-600" />
              Record Vendor Payment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRecordPayment} className="space-y-3">
              <div>
                <Label>Allocate to Purchase Bill</Label>
                <Select
                  value={selectedBillId}
                  onValueChange={(val) => {
                    setSelectedBillId(val);
                    const found = openBills.find((b) => b.id === val);
                    if (found) setAmount(String(found.outstandingAmount));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADVANCE">Unallocated / Advance Payment</SelectItem>
                    {openBills.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.supplierInvoiceNumber} (Due: ₹
                        {Number(b.outstandingAmount).toLocaleString("en-IN")})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Date *</Label>
                  <Input
                    type="date"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label>Amount (₹) *</Label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Method</Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BANK_TRANSFER">Bank Transfer / NEFT</SelectItem>
                      <SelectItem value="UPI">UPI</SelectItem>
                      <SelectItem value="CASH">Cash</SelectItem>
                      <SelectItem value="CHEQUE">Cheque</SelectItem>
                      <SelectItem value="CARD">Card</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Reference #</Label>
                  <Input
                    value={referenceNumber}
                    onChange={(e) => setReferenceNumber(e.target.value)}
                    placeholder="UTR / Cheque #"
                  />
                </div>
              </div>
              <div>
                <Label>Notes</Label>
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={submitting} className="w-full">
                <IndianRupee className="mr-1.5 h-4 w-4" />
                {submitting ? "Recording..." : "Record Payment"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle className="text-base">Purchase History</CardTitle>
          </CardHeader>
          <CardContent>
            {vendor.purchaseBills.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No purchase bills recorded for this vendor yet.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Supplier Inv #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Bill Total</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead className="text-right">Outstanding</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendor.purchaseBills.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-mono font-medium">
                        {b.supplierInvoiceNumber}
                      </TableCell>
                      <TableCell>{b.invoiceDate}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px]">
                          {b.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ₹{Number(b.billTotal).toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right font-mono text-emerald-700">
                        ₹{Number(b.paidAmount).toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold">
                        ₹{Number(b.outstandingAmount).toLocaleString("en-IN")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Vendor Transaction Ledger</CardTitle>
        </CardHeader>
        <CardContent>
          {ledger.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No posted transactions yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Billed (Payable +)</TableHead>
                  <TableHead className="text-right">Paid (Payable -)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ledger.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.date}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-[10px]">
                        {row.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{row.ref}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {row.status}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {row.credit > 0
                        ? `₹${row.credit.toLocaleString("en-IN")}`
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right font-mono text-emerald-700">
                      {row.debit > 0
                        ? `₹${row.debit.toLocaleString("en-IN")}`
                        : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
