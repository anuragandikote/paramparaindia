"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Search, Trash2, Building2, Pencil, ExternalLink } from "lucide-react";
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

interface VendorRecord {
  id: string;
  name: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  gstin: string | null;
  address: string | null;
  city: string | null;
  state: string;
  pincode: string | null;
  paymentTerms: string | null;
  notes: string | null;
  isActive: boolean;
  billsCount: number;
  totalPurchaseValue: number;
  totalAmountPaid: number;
  outstandingPayable: number;
}

const emptyForm = {
  name: "",
  contactPerson: "",
  phone: "",
  email: "",
  gstin: "",
  address: "",
  city: "",
  state: "Karnataka",
  pincode: "",
  paymentTerms: "",
  notes: "",
};

export function VendorsManager() {
  const [vendors, setVendors] = React.useState<VendorRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("active");
  const [outstandingOnly, setOutstandingOnly] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState(emptyForm);

  const loadVendors = React.useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status: statusFilter });
      if (search.trim()) qs.set("search", search.trim());
      if (outstandingOnly) qs.set("withOutstanding", "true");
      const res = await fetch(`/api/vendors?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setVendors(json.data || []);
      }
    } catch {
      toast.error("Failed to load vendors");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, outstandingOnly]);

  React.useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Vendor name is required");
      return;
    }
    setSubmitting(true);
    try {
      const url = editingId ? `/api/vendors/${editingId}` : "/api/vendors";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to save vendor");
        return;
      }
      toast.success(editingId ? `Updated ${form.name}` : `Added vendor ${form.name}`);
      setEditingId(null);
      setForm(emptyForm);
      loadVendors();
    } catch {
      toast.error("Network error while saving vendor");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (v: VendorRecord) => {
    setEditingId(v.id);
    setForm({
      name: v.name,
      contactPerson: v.contactPerson || "",
      phone: v.phone || "",
      email: v.email || "",
      gstin: v.gstin || "",
      address: v.address || "",
      city: v.city || "",
      state: v.state || "Karnataka",
      pincode: v.pincode || "",
      paymentTerms: v.paymentTerms || "",
      notes: v.notes || "",
    });
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      const res = await fetch(`/api/vendors/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to remove vendor");
        return;
      }
      toast.success(
        json.data?.deactivated
          ? `Deactivated ${name} (has transaction history)`
          : `Deleted ${name}`
      );
      loadVendors();
    } catch {
      toast.error("Network error");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-4">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Building2 className="h-4 w-4 text-orange-600" />
            {editingId ? "Edit Vendor" : "Add Vendor / Engineering Works"}
          </CardTitle>
          {editingId && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label htmlFor="vendor-name">Vendor / Workshop Name *</Label>
              <Input
                id="vendor-name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Sri Lakshmi Engineering Works"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="vendor-contact">Contact Person</Label>
                <Input
                  id="vendor-contact"
                  value={form.contactPerson}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, contactPerson: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="vendor-phone">Phone</Label>
                <Input
                  id="vendor-phone"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="vendor-email">Email</Label>
                <Input
                  id="vendor-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="vendor-gstin">GSTIN (Optional)</Label>
                <Input
                  id="vendor-gstin"
                  value={form.gstin}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))
                  }
                  placeholder="29ABCDE1234F1Z5"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="vendor-address">Address</Label>
              <Input
                id="vendor-address"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="vendor-city">City</Label>
                <Input
                  id="vendor-city"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="vendor-terms">Payment Terms</Label>
                <Input
                  id="vendor-terms"
                  value={form.paymentTerms}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, paymentTerms: e.target.value }))
                  }
                  placeholder="Net 15 / Advance"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="vendor-notes">Notes</Label>
              <Input
                id="vendor-notes"
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              />
            </div>
            <Button type="submit" disabled={submitting} className="w-full">
              <Plus className="mr-2 h-4 w-4" />
              {submitting
                ? "Saving..."
                : editingId
                  ? "Update Vendor"
                  : "Add Vendor"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-8">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-base">Vendors ({vendors.length})</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-48">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vendors..."
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="all">All</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="sm"
              variant={outstandingOnly ? "default" : "outline"}
              onClick={() => setOutstandingOnly((p) => !p)}
            >
              Payable Due
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading vendors...
            </p>
          ) : vendors.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No vendors match your filters.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead className="text-right">Purchases</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                  <TableHead className="w-28 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vendors.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/admin/vendors/${v.id}`}
                        className="hover:underline text-primary font-semibold"
                      >
                        {v.name}
                      </Link>
                      <div className="mt-0.5 flex flex-wrap gap-1">
                        {!v.isActive && (
                          <Badge variant="destructive" className="text-[10px]">
                            Inactive
                          </Badge>
                        )}
                        {v.gstin && (
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {v.gstin}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      <div>{v.contactPerson || "—"}</div>
                      <div className="text-xs text-muted-foreground">{v.phone || ""}</div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      ₹{Math.round(v.totalPurchaseValue).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm text-emerald-700">
                      ₹{Math.round(v.totalAmountPaid).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm font-semibold">
                      <span className={v.outstandingPayable > 0 ? "text-orange-700" : ""}>
                        ₹{Math.round(v.outstandingPayable).toLocaleString("en-IN")}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button asChild variant="ghost" size="icon" title="View details">
                          <Link href={`/admin/vendors/${v.id}`}>
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(v)}
                          title="Edit vendor"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(v.id, v.name)}
                          title="Remove vendor"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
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
