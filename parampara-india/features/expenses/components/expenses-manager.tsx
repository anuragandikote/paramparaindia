"use client";

import * as React from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  Receipt,
  Repeat,
  BarChart3,
  Upload,
  ExternalLink,
  CheckCircle2,
  Play,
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

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface ExpenseRecord {
  id: string;
  expenseDate: string;
  category: string;
  categoryConfig: { id: string; name: string } | null;
  description: string;
  payeeName: string | null;
  amountExclGst: string | number;
  gstAmount: string | number;
  totalAmount: string | number;
  paymentStatus: "PAID" | "UNPAID";
  paymentMethod: string;
  paymentReference: string | null;
  receiptPath: string | null;
  recurringExpenseId: string | null;
  vendor: { id: string; name: string } | null;
}

interface RecurringRecord {
  id: string;
  name: string;
  categoryId: string | null;
  categoryConfig: { id: string; name: string } | null;
  description: string;
  amountExclGst: string | number;
  gstAmount: string | number;
  totalAmount: string | number;
  frequency: string;
  customIntervalDays: number | null;
  startDate: string;
  nextDueDate: string;
  endDate: string | null;
  isActive: boolean;
  autoGenerate: boolean;
}

interface ExpenseSummary {
  today: string;
  todayExpenses: number;
  thisMonthExpenses: number;
  pendingExpenses: number;
  recurringCommitmentsCount: number;
  recurringCommitmentsTotal: number;
  categoryBreakdown: Array<{ category: string; amount: number }>;
  monthlyTrends: Array<{ month: string; amount: number }>;
}

export function ExpensesManager() {
  const [tab, setTab] = React.useState<"expenses" | "recurring" | "analytics">(
    "expenses"
  );
  const [categories, setCategories] = React.useState<CategoryOption[]>([]);
  const [vendors, setVendors] = React.useState<Array<{ id: string; name: string }>>([]);
  const [expenses, setExpenses] = React.useState<ExpenseRecord[]>([]);
  const [recurring, setRecurring] = React.useState<RecurringRecord[]>([]);
  const [summary, setSummary] = React.useState<ExpenseSummary | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [pendingFile, setPendingFile] = React.useState<File | null>(null);

  const [form, setForm] = React.useState({
    expenseDate: format(new Date(), "yyyy-MM-dd"),
    categoryId: "",
    vendorId: "",
    payeeName: "",
    description: "",
    amountExclGst: "0",
    gstAmount: "0",
    paymentStatus: "UNPAID" as "PAID" | "UNPAID",
    paymentMethod: "BANK_TRANSFER",
    paymentReference: "",
    notes: "",
  });

  const [recForm, setRecForm] = React.useState({
    name: "",
    categoryId: "",
    description: "",
    amountExclGst: "0",
    gstAmount: "0",
    vendorId: "",
    payeeName: "",
    frequency: "MONTHLY",
    customIntervalDays: "30",
    startDate: format(new Date(), "yyyy-MM-dd"),
    endDate: "",
    autoGenerate: true,
  });

  const loadAll = React.useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, vRes, eRes, rRes] = await Promise.all([
        fetch("/api/expenses/categories"),
        fetch("/api/vendors"),
        fetch("/api/expenses"),
        fetch("/api/expenses/recurring"),
      ]);
      const [cJson, vJson, eJson, rJson] = await Promise.all([
        cRes.json(),
        vRes.json(),
        eRes.json(),
        rRes.json(),
      ]);
      if (cJson.success) setCategories(cJson.data || []);
      if (vJson.success) setVendors(vJson.data || []);
      if (eJson.success) {
        setExpenses(eJson.data?.expenses || []);
        setSummary(eJson.data?.summary || null);
      }
      if (rJson.success) setRecurring(rJson.data || []);
    } catch {
      toast.error("Failed to load expenses");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadAll();
  }, [loadAll]);

  const uploadDoc = async (expenseId: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`/api/expenses/${expenseId}/document`, {
      method: "POST",
      body: fd,
    });
    return res.ok;
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          categoryId: form.categoryId || null,
          vendorId: form.vendorId || null,
          payeeName: form.payeeName || null,
          paymentReference: form.paymentReference || null,
          notes: form.notes || null,
          amountExclGst: Number(form.amountExclGst) || 0,
          gstAmount: Number(form.gstAmount) || 0,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to record expense");
        return;
      }
      if (pendingFile && json.data?.id) {
        await uploadDoc(json.data.id, pendingFile);
      }
      toast.success("Expense recorded");
      setForm((p) => ({
        ...p,
        description: "",
        amountExclGst: "0",
        gstAmount: "0",
        paymentReference: "",
        notes: "",
      }));
      setPendingFile(null);
      await loadAll();
    } catch {
      toast.error("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkPaid = async (id: string) => {
    try {
      const res = await fetch(`/api/expenses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: "PAID" }),
      });
      if (res.ok) {
        toast.success("Marked expense as paid");
        loadAll();
      }
    } catch {
      toast.error("Failed to update payment status");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Expense deleted");
        loadAll();
      }
    } catch {
      toast.error("Failed to delete expense");
    }
  };

  const handleViewDoc = async (id: string) => {
    const res = await fetch(`/api/expenses/${id}/document`);
    const json = await res.json();
    if (res.ok && json.success && json.data?.signedUrl) {
      window.open(json.data.signedUrl, "_blank", "noopener,noreferrer");
    } else {
      toast.error("Document not found");
    }
  };

  const handleCreateRecurring = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/expenses/recurring", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...recForm,
          categoryId: recForm.categoryId || null,
          vendorId: recForm.vendorId || null,
          payeeName: recForm.payeeName || null,
          endDate: recForm.endDate || null,
          customIntervalDays: Number(recForm.customIntervalDays) || 30,
          amountExclGst: Number(recForm.amountExclGst) || 0,
          gstAmount: Number(recForm.gstAmount) || 0,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to save recurring schedule");
        return;
      }
      toast.success(`Saved recurring schedule "${recForm.name}"`);
      setRecForm((p) => ({ ...p, name: "", description: "" }));
      loadAll();
    } catch {
      toast.error("Network error");
    }
  };

  const handleGenerateDue = async () => {
    try {
      const res = await fetch("/api/expenses/recurring/generate", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Generation failed");
        return;
      }
      toast.success(
        `Generated ${json.data?.generatedCount || 0} due expense(s) (Asia/Kolkata: ${json.data?.todayKolkata})`
      );
      loadAll();
    } catch {
      toast.error("Network error");
    }
  };

  const handleToggleRecurring = async (id: string, isActive: boolean) => {
    const res = await fetch(`/api/expenses/recurring/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    if (res.ok) {
      toast.success(isActive ? "Paused recurring schedule" : "Activated recurring schedule");
      loadAll();
    }
  };

  return (
    <div className="space-y-6">
      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Today&apos;s Expenses ({summary.today})
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-bold">
              ₹{Math.round(summary.todayExpenses).toLocaleString("en-IN")}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                This Month&apos;s Expenses
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-bold">
              ₹{Math.round(summary.thisMonthExpenses).toLocaleString("en-IN")}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Pending (Unpaid) Expenses
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-bold text-orange-700">
              ₹{Math.round(summary.pendingExpenses).toLocaleString("en-IN")}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Recurring Commitments ({summary.recurringCommitmentsCount})
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-bold text-blue-700">
              ₹{Math.round(summary.recurringCommitmentsTotal).toLocaleString("en-IN")}
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={tab === "expenses" ? "default" : "outline"}
            onClick={() => setTab("expenses")}
          >
            <Receipt className="mr-1.5 h-4 w-4" />
            Expenses &amp; Entry
          </Button>
          <Button
            size="sm"
            variant={tab === "recurring" ? "default" : "outline"}
            onClick={() => setTab("recurring")}
          >
            <Repeat className="mr-1.5 h-4 w-4" />
            Recurring Schedules ({recurring.length})
          </Button>
          <Button
            size="sm"
            variant={tab === "analytics" ? "default" : "outline"}
            onClick={() => setTab("analytics")}
          >
            <BarChart3 className="mr-1.5 h-4 w-4" />
            Category &amp; Monthly Trends
          </Button>
        </div>
        <Button size="sm" variant="secondary" onClick={handleGenerateDue}>
          <Play className="mr-1.5 h-3.5 w-3.5" />
          Generate Due Expenses
        </Button>
      </div>

      {tab === "expenses" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle className="text-base">Record Operating Expense</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Date *</Label>
                    <Input
                      type="date"
                      value={form.expenseDate}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, expenseDate: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Select
                      value={form.categoryId}
                      onValueChange={(v) => setForm((p) => ({ ...p, categoryId: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>Description *</Label>
                  <Input
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, description: e.target.value }))
                    }
                    placeholder="e.g. Workshop rent / Electricity bill"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Vendor (Optional)</Label>
                    <Select
                      value={form.vendorId || "NONE"}
                      onValueChange={(v) =>
                        setForm((p) => ({ ...p, vendorId: v === "NONE" ? "" : v }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NONE">None</SelectItem>
                        {vendors.map((v) => (
                          <SelectItem key={v.id} value={v.id}>
                            {v.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Payee Name</Label>
                    <Input
                      value={form.payeeName}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, payeeName: e.target.value }))
                      }
                      placeholder="If not a vendor"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Amount Ex-GST (₹)</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.amountExclGst}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, amountExclGst: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <Label>GST (₹)</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.gstAmount}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, gstAmount: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <Label>Status</Label>
                    <Select
                      value={form.paymentStatus}
                      onValueChange={(v: "PAID" | "UNPAID") =>
                        setForm((p) => ({ ...p, paymentStatus: v }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UNPAID">Unpaid</SelectItem>
                        <SelectItem value="PAID">Paid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Method</Label>
                    <Select
                      value={form.paymentMethod}
                      onValueChange={(v) =>
                        setForm((p) => ({ ...p, paymentMethod: v }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BANK_TRANSFER">Bank</SelectItem>
                        <SelectItem value="UPI">UPI</SelectItem>
                        <SelectItem value="CASH">Cash</SelectItem>
                        <SelectItem value="CHEQUE">Cheque</SelectItem>
                        <SelectItem value="OTHER">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Ref #</Label>
                    <Input
                      value={form.paymentReference}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, paymentReference: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div>
                  <label className="inline-flex w-full cursor-pointer items-center justify-center rounded-md border px-3 py-2 text-xs font-medium hover:bg-accent">
                    <Upload className="mr-1.5 h-3.5 w-3.5" />
                    {pendingFile ? pendingFile.name : "Attach Receipt / Document"}
                    <input
                      type="file"
                      accept="application/pdf,image/*"
                      className="hidden"
                      onChange={(e) => setPendingFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
                <Button type="submit" disabled={submitting} className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  {submitting ? "Saving..." : "Record Expense"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle className="text-base">
                Expense Ledger ({expenses.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {loading ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Loading expenses...
                </p>
              ) : expenses.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No expenses recorded yet.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Description / Payee</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ex-GST</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.map((exp) => (
                      <TableRow key={exp.id}>
                        <TableCell className="text-xs">{exp.expenseDate}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px]">
                            {exp.categoryConfig?.name || exp.category.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-sm">{exp.description}</div>
                          <div className="text-xs text-muted-foreground">
                            {exp.vendor?.name || exp.payeeName || ""}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              exp.paymentStatus === "PAID" ? "secondary" : "destructive"
                            }
                            className="text-[10px]"
                          >
                            {exp.paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs">
                          ₹{Number(exp.amountExclGst).toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold">
                          ₹{Number(exp.totalAmount).toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            {exp.paymentStatus === "UNPAID" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Mark as Paid"
                                onClick={() => handleMarkPaid(exp.id)}
                              >
                                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                              </Button>
                            )}
                            {exp.receiptPath && (
                              <Button
                                variant="ghost"
                                size="icon"
                                title="View receipt"
                                onClick={() => handleViewDoc(exp.id)}
                              >
                                <ExternalLink className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(exp.id)}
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
      )}

      {tab === "recurring" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle className="text-base">New Recurring Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateRecurring} className="space-y-3">
                <div>
                  <Label>Schedule Name *</Label>
                  <Input
                    value={recForm.name}
                    onChange={(e) =>
                      setRecForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. Factory Rent"
                    required
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select
                    value={recForm.categoryId}
                    onValueChange={(v) =>
                      setRecForm((p) => ({ ...p, categoryId: v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select..." />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Description *</Label>
                  <Input
                    value={recForm.description}
                    onChange={(e) =>
                      setRecForm((p) => ({ ...p, description: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Ex-GST (₹)</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={recForm.amountExclGst}
                      onChange={(e) =>
                        setRecForm((p) => ({ ...p, amountExclGst: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Frequency</Label>
                    <Select
                      value={recForm.frequency}
                      onValueChange={(v) =>
                        setRecForm((p) => ({ ...p, frequency: v }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DAILY">Daily</SelectItem>
                        <SelectItem value="WEEKLY">Weekly</SelectItem>
                        <SelectItem value="MONTHLY">Monthly</SelectItem>
                        <SelectItem value="QUARTERLY">Quarterly</SelectItem>
                        <SelectItem value="YEARLY">Yearly</SelectItem>
                        <SelectItem value="CUSTOM">Custom Interval</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {recForm.frequency === "CUSTOM" && (
                  <div>
                    <Label>Custom Interval (Days)</Label>
                    <Input
                      type="number"
                      min="1"
                      value={recForm.customIntervalDays}
                      onChange={(e) =>
                        setRecForm((p) => ({
                          ...p,
                          customIntervalDays: e.target.value,
                        }))
                      }
                    />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Start Date *</Label>
                    <Input
                      type="date"
                      value={recForm.startDate}
                      onChange={(e) =>
                        setRecForm((p) => ({ ...p, startDate: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label>End Date (Optional)</Label>
                    <Input
                      type="date"
                      value={recForm.endDate}
                      onChange={(e) =>
                        setRecForm((p) => ({ ...p, endDate: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Save Recurring Schedule
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle className="text-base">
                Active &amp; Paused Recurring Schedules
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Next Due</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recurring.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.name}</TableCell>
                      <TableCell className="text-xs">
                        {r.categoryConfig?.name || "—"}
                      </TableCell>
                      <TableCell className="text-xs">
                        {r.frequency === "CUSTOM"
                          ? `Every ${r.customIntervalDays}d`
                          : r.frequency}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {r.nextDueDate}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ₹{Number(r.totalAmount).toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={r.isActive ? "secondary" : "outline"}>
                          {r.isActive ? "Active" : "Paused"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleRecurring(r.id, r.isActive)}
                        >
                          {r.isActive ? "Pause" : "Resume"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "analytics" && summary && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Category-wise Expenses (Actuals)</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Amount (Ex-GST)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary.categoryBreakdown.map((c) => (
                    <TableRow key={c.category}>
                      <TableCell className="font-medium">{c.category}</TableCell>
                      <TableCell className="text-right font-mono font-semibold">
                        ₹{Math.round(c.amount).toLocaleString("en-IN")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Monthly Expense Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead className="text-right">Total Expenses (Ex-GST)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary.monthlyTrends.map((m) => (
                    <TableRow key={m.month}>
                      <TableCell className="font-mono font-medium">{m.month}</TableCell>
                      <TableCell className="text-right font-mono font-semibold">
                        ₹{Math.round(m.amount).toLocaleString("en-IN")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
