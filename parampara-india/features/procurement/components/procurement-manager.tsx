"use client";

import * as React from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Plus, Trash2, Upload, ExternalLink, PackagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

interface VendorOption {
  id: string;
  name: string;
}

interface ItemOption {
  id: string;
  sku: string;
  name: string;
  unit: string;
  type: string;
}

interface GrnRecord {
  id: string;
  grnNumber: string;
  receivedDate: string;
  vendorInvoiceNumber: string | null;
  vendorBillPath: string | null;
  subtotalExclGst: string | number;
  gstAmount: string | number;
  shippingAndOtherCharges: string | number;
  totalAmount: string | number;
  vendor: { id: string; name: string };
  items: Array<{
    id: string;
    quantity: string | number;
    landedUnitCost: string | number;
    item: { sku: string; name: string; unit: string };
  }>;
}

function nextGrnNumber(prev?: string | null) {
  if (!prev) return "GRN-001";
  const m = prev.match(/^(.*?)(\d+)$/);
  if (!m) return "GRN-001";
  return `${m[1]}${String(Number(m[2]) + 1).padStart(m[2].length, "0")}`;
}

export function ProcurementManager() {
  const [vendors, setVendors] = React.useState<VendorOption[]>([]);
  const [items, setItems] = React.useState<ItemOption[]>([]);
  const [receipts, setReceipts] = React.useState<GrnRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);

  const [grnNumber, setGrnNumber] = React.useState("GRN-001");
  const [vendorId, setVendorId] = React.useState("");
  const [receivedDate, setReceivedDate] = React.useState(() =>
    format(new Date(), "yyyy-MM-dd")
  );
  const [vendorInvoiceNumber, setVendorInvoiceNumber] = React.useState("");
  const [shippingAndOtherCharges, setShippingAndOtherCharges] = React.useState("0");
  const [notes, setNotes] = React.useState("");
  const [lines, setLines] = React.useState([
    { itemId: "", quantity: "1", unitCostExclGst: "0", gstRate: "18" },
  ]);

  const loadAll = React.useCallback(async () => {
    setLoading(true);
    try {
      const [vRes, iRes, rRes] = await Promise.all([
        fetch("/api/vendors"),
        fetch("/api/inventory/items"),
        fetch("/api/procurement/receipts"),
      ]);
      const [vJson, iJson, rJson] = await Promise.all([
        vRes.json(),
        iRes.json(),
        rRes.json(),
      ]);
      if (vJson.success) setVendors(vJson.data || []);
      if (iJson.success) setItems(iJson.data || []);
      if (rJson.success) {
        setReceipts(rJson.data?.receipts || []);
        if (rJson.data?.lastGrnNumber) {
          setGrnNumber(nextGrnNumber(rJson.data.lastGrnNumber));
        }
      }
    } catch {
      toast.error("Failed to load procurement data");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorId) {
      toast.error("Please select a vendor");
      return;
    }
    const validLines = lines.filter((l) => l.itemId && Number(l.quantity) > 0);
    if (validLines.length === 0) {
      toast.error("Add at least one valid component line");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/procurement/receipts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grnNumber,
          vendorId,
          receivedDate,
          vendorInvoiceNumber: vendorInvoiceNumber || null,
          shippingAndOtherCharges: Number(shippingAndOtherCharges) || 0,
          notes: notes || null,
          items: validLines.map((l) => ({
            itemId: l.itemId,
            quantity: Number(l.quantity),
            unitCostExclGst: Number(l.unitCostExclGst) || 0,
            gstRate: Number(l.gstRate) || 0,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to post goods receipt");
        return;
      }
      toast.success(`Posted ${grnNumber} and updated stock`);
      setVendorInvoiceNumber("");
      setShippingAndOtherCharges("0");
      setNotes("");
      setLines([{ itemId: "", quantity: "1", unitCostExclGst: "0", gstRate: "18" }]);
      await loadAll();
    } catch {
      toast.error("Network error posting goods receipt");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUploadBill = async (grnId: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch(`/api/procurement/receipts/${grnId}/bill`, {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to upload bill");
        return;
      }
      toast.success("Vendor bill uploaded");
      loadAll();
    } catch {
      toast.error("Upload failed");
    }
  };

  const handleViewBill = async (grnId: string) => {
    try {
      const res = await fetch(`/api/procurement/receipts/${grnId}/bill`);
      const json = await res.json();
      if (res.ok && json.success && json.data?.signedUrl) {
        window.open(json.data.signedUrl, "_blank", "noopener,noreferrer");
      } else {
        toast.error(json.error?.message || "Bill not available");
      }
    } catch {
      toast.error("Failed to fetch bill link");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <PackagePlus className="h-4 w-4 text-orange-600" />
            Record Goods Receipt (GRN)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <Label>GRN Number *</Label>
                <Input
                  value={grnNumber}
                  onChange={(e) => setGrnNumber(e.target.value)}
                  required
                />
              </div>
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
                <Label>Received Date *</Label>
                <Input
                  type="date"
                  value={receivedDate}
                  onChange={(e) => setReceivedDate(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label>Vendor Bill No.</Label>
                <Input
                  value={vendorInvoiceNumber}
                  onChange={(e) => setVendorInvoiceNumber(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div>
                <Label>Freight / Job-Work (₹)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={shippingAndOtherCharges}
                  onChange={(e) => setShippingAndOtherCharges(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Received Items</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setLines((p) => [
                      ...p,
                      { itemId: "", quantity: "1", unitCostExclGst: "0", gstRate: "18" },
                    ])
                  }
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  Add Item
                </Button>
              </div>
              {lines.map((line, idx) => (
                <div
                  key={idx}
                  className="grid gap-2 rounded-md border p-2.5 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5">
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
                      placeholder="Unit Cost (ex-GST)"
                      value={line.unitCostExclGst}
                      onChange={(e) =>
                        setLines((p) =>
                          p.map((r, i) =>
                            i === idx ? { ...r, unitCostExclGst: e.target.value } : r
                          )
                        )
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      placeholder="GST %"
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
                      onClick={() =>
                        setLines((p) => p.filter((_, i) => i !== idx))
                      }
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes (optional)"
                className="max-w-md"
              />
              <Button type="submit" disabled={submitting}>
                {submitting ? "Posting..." : "Post Goods Receipt & Add Stock"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Goods Receipts</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Loading receipts...
            </p>
          ) : receipts.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No goods receipts recorded yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>GRN #</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Ex-GST</TableHead>
                  <TableHead className="text-right">Total (incl. GST)</TableHead>
                  <TableHead className="text-right">Vendor Bill</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receipts.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono font-medium">
                      {r.grnNumber}
                      {r.vendorInvoiceNumber && (
                        <div className="text-xs text-muted-foreground">
                          Bill: {r.vendorInvoiceNumber}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>{r.receivedDate}</TableCell>
                    <TableCell>{r.vendor.name}</TableCell>
                    <TableCell className="text-xs">
                      {r.items
                        .map(
                          (it) =>
                            `${it.item.name} × ${Number(it.quantity)} ${it.item.unit}`
                        )
                        .join(", ")}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ₹{Number(r.subtotalExclGst).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right font-mono font-medium">
                      ₹{Number(r.totalAmount).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {r.vendorBillPath && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewBill(r.id)}
                          >
                            <ExternalLink className="mr-1 h-3.5 w-3.5" />
                            View
                          </Button>
                        )}
                        <label className="inline-flex cursor-pointer items-center rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-accent">
                          <Upload className="mr-1 h-3.5 w-3.5" />
                          {r.vendorBillPath ? "Replace" : "Upload"}
                          <input
                            type="file"
                            accept="application/pdf,image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadBill(r.id, file);
                            }}
                          />
                        </label>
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
