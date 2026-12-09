"use client";

import * as React from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  Upload,
  ExternalLink,
  CheckCircle2,
  FileText,
  XCircle,
  Pencil,
} from "lucide-react";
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
import { calculatePurchaseBill } from "@/lib/procurement/calculations";

interface VendorOption {
  id: string;
  name: string;
}

interface ItemOption {
  id: string;
  sku: string;
  name: string;
  unit: string;
}

interface BillRecord {
  id: string;
  vendorId: string;
  supplierInvoiceNumber: string;
  invoiceDate: string;
  dueDate: string | null;
  subtotalExclGst: string | number;
  discountTotal: string | number;
  gstAmount: string | number;
  freightAndAdditionalCosts: string | number;
  billTotal: string | number;
  paidAmount: string | number;
  outstandingAmount: string | number;
  status: "DRAFT" | "POSTED" | "PARTIALLY_PAID" | "PAID" | "CANCELLED";
  documentPath: string | null;
  notes: string | null;
  vendor: { id: string; name: string };
  items: Array<{
    id: string;
    itemId: string;
    description: string | null;
    quantity: string | number;
    unitPrice: string | number;
    discountAmount: string | number;
    gstRate: string | number;
    landedUnitCost: string | number;
    item: { sku: string; name: string; unit: string };
  }>;
}

interface FormLine {
  itemId: string;
  quantity: string;
  unitPrice: string;
  discountAmount: string;
  gstRate: string;
}

const emptyLine = (): FormLine => ({
  itemId: "",
  quantity: "1",
  unitPrice: "0",
  discountAmount: "0",
  gstRate: "18",
});

export function PurchaseBillsManager() {
  const [vendors, setVendors] = React.useState<VendorOption[]>([]);
  const [items, setItems] = React.useState<ItemOption[]>([]);
  const [bills, setBills] = React.useState<BillRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);

  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [search, setSearch] = React.useState("");
  const [editingDraftId, setEditingDraftId] = React.useState<string | null>(null);

  const [vendorId, setVendorId] = React.useState("");
  const [supplierInvoiceNumber, setSupplierInvoiceNumber] = React.useState("");
  const [invoiceDate, setInvoiceDate] = React.useState(() =>
    format(new Date(), "yyyy-MM-dd")
  );
  const [dueDate, setDueDate] = React.useState("");
  const [freightAndAdditionalCosts, setFreightAndAdditionalCosts] = React.useState("0");
  const [notes, setNotes] = React.useState("");
  const [lines, setLines] = React.useState<FormLine[]>([emptyLine()]);
  const [pendingFile, setPendingFile] = React.useState<File | null>(null);

  const loadAll = React.useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "ALL") qs.set("status", statusFilter);
      if (search.trim()) qs.set("search", search.trim());

      const [vRes, iRes, bRes] = await Promise.all([
        fetch("/api/vendors"),
        fetch("/api/inventory/items"),
        fetch(`/api/purchase-bills?${qs.toString()}`),
      ]);
      const [vJson, iJson, bJson] = await Promise.all([
        vRes.json(),
        iRes.json(),
        bRes.json(),
      ]);
      if (vJson.success) setVendors(vJson.data || []);
      if (iJson.success) setItems(iJson.data || []);
      if (bJson.success) setBills(bJson.data || []);
    } catch {
      toast.error("Failed to load purchase bills");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  React.useEffect(() => {
    loadAll();
  }, [loadAll]);

  const previewSummary = React.useMemo(() => {
    const valid = lines
      .filter((l) => l.itemId && Number(l.quantity) > 0)
      .map((l) => ({
        itemId: l.itemId,
        quantity: Number(l.quantity) || 0,
        unitPrice: Number(l.unitPrice) || 0,
        discountAmount: Number(l.discountAmount) || 0,
        gstRate: Number(l.gstRate) || 0,
      }));
    if (valid.length === 0) return null;
    try {
      return calculatePurchaseBill(valid, Number(freightAndAdditionalCosts) || 0);
    } catch {
      return null;
    }
  }, [lines, freightAndAdditionalCosts]);

  const resetForm = () => {
    setEditingDraftId(null);
    setVendorId("");
    setSupplierInvoiceNumber("");
    setInvoiceDate(format(new Date(), "yyyy-MM-dd"));
    setDueDate("");
    setFreightAndAdditionalCosts("0");
    setNotes("");
    setLines([emptyLine()]);
    setPendingFile(null);
  };

  const uploadDocument = async (billId: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`/api/purchase-bills/${billId}/document`, {
      method: "POST",
      body: fd,
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error(json.error?.message || "Document upload failed");
      return false;
    }
    return true;
  };

  const handleSave = async (postImmediately: boolean) => {
    if (!vendorId) {
      toast.error("Please select a vendor");
      return;
    }
    if (!supplierInvoiceNumber.trim()) {
      toast.error("Supplier invoice number is required");
      return;
    }
    const validLines = lines.filter((l) => l.itemId && Number(l.quantity) > 0);
    if (validLines.length === 0) {
      toast.error("Add at least one valid line item");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        vendorId,
        supplierInvoiceNumber: supplierInvoiceNumber.trim(),
        invoiceDate,
        dueDate: dueDate || null,
        freightAndAdditionalCosts: Number(freightAndAdditionalCosts) || 0,
        notes: notes || null,
        postImmediately: editingDraftId ? false : postImmediately,
        items: validLines.map((l) => ({
          itemId: l.itemId,
          quantity: Number(l.quantity),
          unitPrice: Number(l.unitPrice) || 0,
          discountAmount: Number(l.discountAmount) || 0,
          gstRate: Number(l.gstRate) || 0,
        })),
      };

      const res = await fetch(
        editingDraftId ? `/api/purchase-bills/${editingDraftId}` : "/api/purchase-bills",
        {
          method: editingDraftId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to save purchase bill");
        return;
      }

      const savedId = json.data.id as string;
      if (editingDraftId && postImmediately) {
        const postRes = await fetch(`/api/purchase-bills/${savedId}/post`, {
          method: "POST",
        });
        const postJson = await postRes.json();
        if (!postRes.ok || !postJson.success) {
          toast.error(postJson.error?.message || "Draft saved, but posting failed");
          return;
        }
      }

      if (pendingFile) {
        await uploadDocument(savedId, pendingFile);
      }

      toast.success(
        postImmediately
          ? `Posted bill ${supplierInvoiceNumber} — stock & payable updated`
          : `Saved draft ${supplierInvoiceNumber}`
      );
      resetForm();
      await loadAll();
    } catch {
      toast.error("Network error saving purchase bill");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditDraft = (bill: BillRecord) => {
    setEditingDraftId(bill.id);
    setVendorId(bill.vendorId);
    setSupplierInvoiceNumber(bill.supplierInvoiceNumber);
    setInvoiceDate(bill.invoiceDate);
    setDueDate(bill.dueDate || "");
    setFreightAndAdditionalCosts(String(bill.freightAndAdditionalCosts));
    setNotes(bill.notes || "");
    setLines(
      bill.items.map((it) => ({
        itemId: it.itemId,
        quantity: String(it.quantity),
        unitPrice: String(it.unitPrice),
        discountAmount: String(it.discountAmount),
        gstRate: String(it.gstRate),
      }))
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePostDraft = async (id: string, invNo: string) => {
    try {
      const res = await fetch(`/api/purchase-bills/${id}/post`, { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to post bill");
        return;
      }
      toast.success(`Posted ${invNo} — inventory & payable updated`);
      loadAll();
    } catch {
      toast.error("Network error");
    }
  };

  const handleCancelBill = async (id: string, invNo: string) => {
    try {
      const res = await fetch(`/api/purchase-bills/${id}/cancel`, { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to cancel bill");
        return;
      }
      toast.success(`Cancelled ${invNo} and reversed stock`);
      loadAll();
    } catch {
      toast.error("Network error");
    }
  };

  const handleViewDoc = async (id: string) => {
    try {
      const res = await fetch(`/api/purchase-bills/${id}/document`);
      const json = await res.json();
      if (res.ok && json.success && json.data?.signedUrl) {
        window.open(json.data.signedUrl, "_blank", "noopener,noreferrer");
      } else {
        toast.error(json.error?.message || "Document not found");
      }
    } catch {
      toast.error("Failed to open document");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4 text-orange-600" />
            {editingDraftId ? "Edit Draft Purchase Bill" : "New Purchase Bill"}
          </CardTitle>
          {editingDraftId && (
            <Button variant="ghost" size="sm" onClick={resetForm}>
              Cancel Edit
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <Label>Vendor *</Label>
              <Select value={vendorId} onValueChange={setVendorId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select vendor..." />
                </SelectTrigger>
                <SelectContent>
                  {vendors.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Supplier Invoice # *</Label>
              <Input
                value={supplierInvoiceNumber}
                onChange={(e) => setSupplierInvoiceNumber(e.target.value)}
                placeholder="e.g. SLEW/2026/042"
              />
            </div>
            <div>
              <Label>Bill Date *</Label>
              <Input
                type="date"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
              />
            </div>
            <div>
              <Label>Due Date</Label>
              <Input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div>
              <Label>Freight / Landed Charges (₹)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={freightAndAdditionalCosts}
                onChange={(e) => setFreightAndAdditionalCosts(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Line Items (Ex-GST Unit Price, Discount &amp; GST %)</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setLines((p) => [...p, emptyLine()])}
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Add Line
              </Button>
            </div>
            {lines.map((line, idx) => (
              <div
                key={idx}
                className="grid gap-2 rounded-md border p-2.5 sm:grid-cols-12"
              >
                <div className="sm:col-span-4">
                  <Select
                    value={line.itemId}
                    onValueChange={(val) =>
                      setLines((p) =>
                        p.map((r, i) => (i === idx ? { ...r, itemId: val } : r))
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select inventory item..." />
                    </SelectTrigger>
                    <SelectContent>
                      {items.map((it) => (
                        <SelectItem key={it.id} value={it.id}>
                          {it.sku} — {it.name} ({it.unit})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <Input
                    type="number"
                    min="0.001"
                    step="0.001"
                    placeholder="Qty"
                    value={line.quantity}
                    onChange={(e) =>
                      setLines((p) =>
                        p.map((r, i) =>
                          i === idx ? { ...r, quantity: e.target.value } : r
                        )
                      )
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Price (ex-GST)"
                    value={line.unitPrice}
                    onChange={(e) =>
                      setLines((p) =>
                        p.map((r, i) =>
                          i === idx ? { ...r, unitPrice: e.target.value } : r
                        )
                      )
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Discount (₹)"
                    value={line.discountAmount}
                    onChange={(e) =>
                      setLines((p) =>
                        p.map((r, i) =>
                          i === idx ? { ...r, discountAmount: e.target.value } : r
                        )
                      )
                    }
                  />
                </div>
                <div className="sm:col-span-1">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    placeholder="GST%"
                    value={line.gstRate}
                    onChange={(e) =>
                      setLines((p) =>
                        p.map((r, i) =>
                          i === idx ? { ...r, gstRate: e.target.value } : r
                        )
                      )
                    }
                  />
                </div>
                <div className="flex items-center justify-end sm:col-span-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={lines.length === 1}
                    onClick={() => setLines((p) => p.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {previewSummary && (
            <div className="grid gap-3 rounded-lg border bg-muted/40 p-3 text-sm sm:grid-cols-5">
              <div>
                <div className="text-xs text-muted-foreground">Subtotal (Ex-GST)</div>
                <div className="font-mono font-semibold">
                  ₹{previewSummary.subtotalExclGst.toLocaleString("en-IN")}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Discounts</div>
                <div className="font-mono">
                  ₹{previewSummary.discountTotal.toLocaleString("en-IN")}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Input GST (Separate)</div>
                <div className="font-mono">
                  ₹{previewSummary.gstAmount.toLocaleString("en-IN")}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Freight / Landed</div>
                <div className="font-mono">
                  ₹{previewSummary.freightAndAdditionalCosts.toLocaleString("en-IN")}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Bill Total</div>
                <div className="font-mono text-base font-bold">
                  ₹{previewSummary.billTotal.toLocaleString("en-IN")}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes (optional)"
                className="w-64"
              />
              <label className="inline-flex cursor-pointer items-center rounded-md border px-3 py-2 text-xs font-medium hover:bg-accent">
                <Upload className="mr-1.5 h-3.5 w-3.5" />
                {pendingFile ? pendingFile.name : "Attach Bill PDF/Image"}
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  className="hidden"
                  onChange={(e) => setPendingFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => handleSave(false)}
              >
                Save Draft
              </Button>
              <Button
                type="button"
                disabled={submitting}
                onClick={() => handleSave(true)}
              >
                <CheckCircle2 className="mr-1.5 h-4 w-4" />
                Confirm &amp; Post Bill
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-base">Purchase Bills ({bills.length})</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice # or vendor..."
              className="w-56"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="POSTED">Posted</SelectItem>
                <SelectItem value="PARTIALLY_PAID">Partially Paid</SelectItem>
                <SelectItem value="PAID">Paid</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Loading purchase bills...
            </p>
          ) : bills.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No purchase bills found.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier Inv #</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ex-GST</TableHead>
                  <TableHead className="text-right">GST</TableHead>
                  <TableHead className="text-right">Bill Total</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bills.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-mono font-medium">
                      {b.supplierInvoiceNumber}
                    </TableCell>
                    <TableCell>{b.vendor.name}</TableCell>
                    <TableCell>{b.invoiceDate}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          b.status === "PAID"
                            ? "default"
                            : b.status === "CANCELLED"
                              ? "destructive"
                              : "secondary"
                        }
                        className="text-[10px]"
                      >
                        {b.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ₹{Number(b.subtotalExclGst).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ₹{Number(b.gstAmount).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      ₹{Number(b.billTotal).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right font-mono text-orange-700">
                      ₹{Number(b.outstandingAmount).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {b.status === "DRAFT" && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Edit draft"
                              onClick={() => handleEditDraft(b)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handlePostDraft(b.id, b.supplierInvoiceNumber)
                              }
                            >
                              Post
                            </Button>
                          </>
                        )}
                        {b.status === "POSTED" && Number(b.paidAmount) === 0 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Cancel & reverse stock"
                            onClick={() =>
                              handleCancelBill(b.id, b.supplierInvoiceNumber)
                            }
                          >
                            <XCircle className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                        {b.documentPath ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="View document"
                            onClick={() => handleViewDoc(b.id)}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        ) : (
                          <label
                            className="inline-flex cursor-pointer items-center rounded-md p-1.5 hover:bg-accent"
                            title="Upload document"
                          >
                            <Upload className="h-4 w-4" />
                            <input
                              type="file"
                              accept="application/pdf,image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file && (await uploadDocument(b.id, file))) {
                                  toast.success("Document uploaded");
                                  loadAll();
                                }
                              }}
                            />
                          </label>
                        )}
                      </div>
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
