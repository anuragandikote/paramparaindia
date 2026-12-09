"use client";

import * as React from "react";
import { addDays, format } from "date-fns";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import { toast } from "sonner";
import {
  Download,
  Eye,
  ExternalLink,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { companyDetails } from "@/data/invoice-config";
import type { InvoiceData, InvoiceLineItem } from "@/types/invoice";
import { ProductCombobox } from "./product-combobox";
import { InvoicePreview } from "./invoice-preview";

function createLineItem(): InvoiceLineItem {
  return {
    id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    description: "",
    model: "",
    quantity: 1,
    rate: 0,
  };
}

const LAST_INVOICE_STORAGE_KEY = "parampara_last_invoice_number";

function getNextInvoiceNumber(previous?: string | null): string {
  if (!previous) return "INV-PRMIND-001";
  const match = previous.trim().match(/^(.*?)(\d+)$/);
  if (!match) return "INV-PRMIND-001";
  const [, prefix, numStr] = match;
  const nextNum = String(Number(numStr) + 1).padStart(numStr.length, "0");
  return `${prefix}${nextNum}`;
}

function createInitialInvoice(invoiceNumber = "INV-PRMIND-001"): InvoiceData {
  const today = new Date();
  return {
    invoiceNumber,
    invoiceDate: format(today, "yyyy-MM-dd"),
    dueDate: format(addDays(today, 30), "yyyy-MM-dd"),
    billTo: {
      name: "",
      address: "",
      email: "",
      phone: "",
      gstNumber: "",
      pincode: "",
      city: "",
      state: "Karnataka",
    },
    lineItems: [createLineItem()],
    notes: "",
  };
}

function formatInrDecimal(amount: number) {
  return `₹${amount.toFixed(2)}`;
}

interface SavedInvoiceRecord {
  id: string;
  invoiceNumber: string;
  status?: "POSTED" | "CANCELLED";
  invoiceDate: string;
  dueDate: string;
  billToName: string;
  billToAddress: string | null;
  billToEmail: string | null;
  billToPhone: string | null;
  billToGst: string | null;
  billToPincode: string | null;
  billToCity: string | null;
  billToState: string;
  isKarnataka: boolean;
  totalAmount: number;
  notes: string | null;
  pdfPath: string | null;
  pdfUploadedAt: string | null;
  items: Array<{
    id: string;
    description: string;
    model: string;
    quantity: number;
    rate: number;
  }>;
}

export function InvoiceGenerator() {
  const [invoice, setInvoice] = React.useState<InvoiceData>(() =>
    createInitialInvoice("INV-PRMIND-001")
  );
  const [previousInvoiceNumber, setPreviousInvoiceNumber] = React.useState<string | null>(
    null
  );
  const [savedInvoices, setSavedInvoices] = React.useState<SavedInvoiceRecord[]>([]);
  const [historySearch, setHistorySearch] = React.useState("");
  const [loadingHistory, setLoadingHistory] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<"editor" | "preview" | "history">("editor");
  const [isCapturingPdf, setIsCapturingPdf] = React.useState(false);
  const [showClearPrompt, setShowClearPrompt] = React.useState(false);
  const [fetchingCity, setFetchingCity] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);

  const fetchSavedInvoices = React.useCallback(async (searchQuery = "") => {
    setLoadingHistory(true);
    try {
      const qs = new URLSearchParams({ limit: "15" });
      if (searchQuery.trim()) qs.set("search", searchQuery.trim());
      const res = await fetch(`/api/invoices?${qs.toString()}`);
      if (!res.ok) return;
      const json = await res.json();
      if (json.success) {
        setSavedInvoices(json.data?.invoices || []);
        const dbLast = json.data?.lastInvoiceNumber;
        if (dbLast) {
          setPreviousInvoiceNumber(dbLast);
          setInvoice((prev) =>
            prev.invoiceNumber === "INV-PRMIND-001" && !prev.billTo.name
              ? { ...prev, invoiceNumber: getNextInvoiceNumber(dbLast) }
              : prev
          );
        }
      }
    } catch {
      // Fallback to localStorage handled below
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LAST_INVOICE_STORAGE_KEY);
      if (saved) {
        setPreviousInvoiceNumber(saved);
        setInvoice((prev) => ({
          ...prev,
          invoiceNumber: getNextInvoiceNumber(saved),
        }));
      }
    } catch {
      // Ignore storage access errors
    }
    fetchSavedInvoices();
  }, [fetchSavedInvoices]);

  const total = React.useMemo(
    () =>
      invoice.lineItems.reduce(
        (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0),
        0
      ),
    [invoice.lineItems]
  );

  const tax = React.useMemo(() => total - total / (1 + 0.05), [total]);
  const subtotalExclGst = React.useMemo(() => total - tax, [total, tax]);
  const isKarnataka = React.useMemo(
    () => invoice.billTo.state.trim().toLowerCase() === "karnataka",
    [invoice.billTo.state]
  );
  const cgst = isKarnataka ? tax / 2 : 0;
  const sgst = isKarnataka ? tax / 2 : 0;
  const igst = isKarnataka ? 0 : tax;

  React.useEffect(() => {
    const pincode = invoice.billTo.pincode;
    if (!/^\d{6}$/.test(pincode)) return;

    let cancelled = false;
    setFetchingCity(true);

    fetch(`https://api.postalpincode.in/pincode/${pincode}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const first = Array.isArray(data) ? data[0] : null;
        if (
          first?.Status === "Success" &&
          Array.isArray(first.PostOffice) &&
          first.PostOffice.length > 0
        ) {
          const office = first.PostOffice[0];
          const detectedCity = office.District || office.Name || "";
          const detectedState = office.State || "";
          if (detectedCity || detectedState) {
            setInvoice((prev) => ({
              ...prev,
              billTo: {
                ...prev.billTo,
                city: detectedCity || prev.billTo.city,
                state: detectedState || prev.billTo.state,
              },
            }));
          }
        }
      })
      .catch(() => {
        // Silent error handling per specification
      })
      .finally(() => {
        if (!cancelled) setFetchingCity(false);
      });

    return () => {
      cancelled = true;
    };
  }, [invoice.billTo.pincode]);

  const updateBillTo = (field: keyof InvoiceData["billTo"], value: string) => {
    setInvoice((prev) => ({
      ...prev,
      billTo: { ...prev.billTo, [field]: value },
    }));
  };

  const updateLineItem = (
    id: string,
    patch: Partial<InvoiceLineItem>
  ) => {
    setInvoice((prev) => ({
      ...prev,
      lineItems: prev.lineItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const addLineItem = () => {
    setInvoice((prev) => ({
      ...prev,
      lineItems: [...prev.lineItems, createLineItem()],
    }));
  };

  const removeLineItem = (id: string) => {
    setInvoice((prev) => {
      if (prev.lineItems.length <= 1) return prev;
      return {
        ...prev,
        lineItems: prev.lineItems.filter((item) => item.id !== id),
      };
    });
  };

  const saveInvoiceToDb = async (silent = false): Promise<string | null> => {
    setSaving(true);
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceNumber: invoice.invoiceNumber,
          invoiceDate: invoice.invoiceDate,
          dueDate: invoice.dueDate,
          billTo: invoice.billTo,
          lineItems: invoice.lineItems.map((item) => ({
            description: item.description,
            model: item.model,
            quantity: Number(item.quantity) || 1,
            rate: Number(item.rate) || 0,
          })),
          notes: invoice.notes,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        if (!silent) {
          toast.error(
            json.error?.message || json.message || "Failed to save invoice to database"
          );
        }
        return null;
      }

      try {
        window.localStorage.setItem(
          LAST_INVOICE_STORAGE_KEY,
          invoice.invoiceNumber
        );
      } catch {
        // Ignore storage errors
      }
      setPreviousInvoiceNumber(invoice.invoiceNumber);
      await fetchSavedInvoices(historySearch);
      if (!silent) {
        toast.success(`Saved ${invoice.invoiceNumber} to database`);
        const warnings = json.data?.stockWarnings as
          | Array<{ model: string; balanceAfter: number }>
          | undefined;
        if (warnings && warnings.length > 0) {
          toast.warning(
            `Low/negative stock for ${warnings
              .map((w) => `${w.model} (${w.balanceAfter} left)`)
              .join(", ")}`
          );
        }
      }
      return json.data?.id || null;
    } catch {
      if (!silent) {
        toast.error("Could not save invoice to database");
      }
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleLoadSavedInvoice = (record: SavedInvoiceRecord) => {
    setInvoice({
      invoiceNumber: record.invoiceNumber,
      invoiceDate: record.invoiceDate,
      dueDate: record.dueDate,
      billTo: {
        name: record.billToName || "",
        address: record.billToAddress || "",
        email: record.billToEmail || "",
        phone: record.billToPhone || "",
        gstNumber: record.billToGst || "",
        pincode: record.billToPincode || "",
        city: record.billToCity || "",
        state: record.billToState || "Karnataka",
      },
      lineItems:
        record.items.length > 0
          ? record.items.map((item) => ({
              id: item.id,
              description: item.description,
              model: item.model,
              quantity: item.quantity,
              rate: item.rate,
            }))
          : [createLineItem()],
      notes: record.notes || "",
    });
    setActiveTab("preview");
    toast.success(`Loaded ${record.invoiceNumber}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteSavedInvoice = async (id: string, invoiceNumber: string) => {
    try {
      const res = await fetch(`/api/invoices/${id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Failed to delete invoice");
        return;
      }
      toast.success(`Deleted ${invoiceNumber}`);
      await fetchSavedInvoices(historySearch);
    } catch {
      toast.error("Network error while deleting invoice");
    }
  };

  const handleCancelSavedInvoice = async (id: string, invoiceNumber: string) => {
    try {
      const res = await fetch(`/api/invoices/${id}/cancel`, { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to cancel invoice");
        return;
      }
      toast.success(`Cancelled ${invoiceNumber} and restored finished stock`);
      await fetchSavedInvoices(historySearch);
    } catch {
      toast.error("Network error while cancelling invoice");
    }
  };

  const handleDownloadStoredPdf = async (id: string, invoiceNumber: string) => {
    try {
      const res = await fetch(`/api/invoices/${id}/pdf`);
      const json = await res.json();
      if (!res.ok || !json.success || !json.data?.signedUrl) {
        toast.error(json.message || "Stored PDF not available");
        return;
      }
      window.open(json.data.signedUrl, "_blank", "noopener,noreferrer");
      toast.success(`Opening stored PDF for ${invoiceNumber}`);
    } catch {
      toast.error("Failed to fetch stored PDF link");
    }
  };

  const handleReset = () => {
    setInvoice(createInitialInvoice(getNextInvoiceNumber(previousInvoiceNumber)));
    setActiveTab("editor");
    toast.success("Invoice form reset");
  };

  const downloadPDF = async () => {
    setExporting(true);
    setIsCapturingPdf(true);
    try {
      // Save to database before/alongside PDF export
      const savedId = await saveInvoiceToDb(true);

      // Wait a tick for offscreen/tab preview to render if needed
      await new Promise((resolve) => setTimeout(resolve, 150));

      const el = document.getElementById("invoice-preview");
      if (!el) {
        toast.error("Unable to find invoice preview element.");
        return;
      }

      const dataUrl = await toPng(el, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const contentWidth = pdfWidth - margin * 2;
      const pageContentHeight = pdfHeight - margin * 2;

      const imgProps = pdf.getImageProperties(dataUrl);
      const imgHeight = (imgProps.height * contentWidth) / imgProps.width;

      let heightLeft = imgHeight;
      let position = margin;

      pdf.addImage(dataUrl, "PNG", margin, position, contentWidth, imgHeight);
      heightLeft -= pageContentHeight;

      while (heightLeft > 0) {
        position = margin - (imgHeight - heightLeft);
        pdf.addPage();
        pdf.addImage(dataUrl, "PNG", margin, position, contentWidth, imgHeight);
        heightLeft -= pageContentHeight;
      }

      // Always save locally even if cloud upload fails
      pdf.save(`${invoice.invoiceNumber}.pdf`);
      try {
        window.localStorage.setItem(
          LAST_INVOICE_STORAGE_KEY,
          invoice.invoiceNumber
        );
        setPreviousInvoiceNumber(invoice.invoiceNumber);
      } catch {
        // Ignore storage access errors
      }

      if (savedId) {
        try {
          const pdfBlob = pdf.output("blob");
          const formData = new FormData();
          formData.append(
            "file",
            new File([pdfBlob], `${invoice.invoiceNumber}.pdf`, {
              type: "application/pdf",
            })
          );

          const uploadRes = await fetch(`/api/invoices/${savedId}/pdf`, {
            method: "POST",
            body: formData,
          });
          const uploadJson = await uploadRes.json();
          if (uploadRes.ok && uploadJson.success) {
            toast.success(
              `Downloaded ${invoice.invoiceNumber}.pdf & saved to cloud storage`
            );
            await fetchSavedInvoices(historySearch);
          } else {
            toast.warning(
              `Downloaded locally, but cloud upload failed: ${uploadJson.message || "Unknown error"}`
            );
          }
        } catch {
          toast.warning("Downloaded locally, but cloud upload failed.");
        }
      } else {
        toast.warning(
          `Downloaded ${invoice.invoiceNumber}.pdf locally (database save failed).`
        );
      }

      setShowClearPrompt(true);
    } catch {
      toast.error("Failed to generate PDF. Please try again.");
    } finally {
      setIsCapturingPdf(false);
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Compact Workspace Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
        <div className="inline-flex rounded-lg border bg-muted/50 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("editor")}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeTab === "editor"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Create / Edit
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeTab === "preview"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            A4 Preview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeTab === "history"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Saved Invoices ({savedInvoices.length})
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>
            Active:{" "}
            <strong className="text-foreground">{invoice.invoiceNumber}</strong>
          </span>
          <span>·</span>
          <span>
            Total:{" "}
            <strong className="text-foreground">{formatInrDecimal(total)}</strong>
          </span>
        </div>
      </div>

      {activeTab === "editor" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
          {/* Main Form */}
          <div className="space-y-5">
            {/* Invoice Details + Compact Bill From */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>Invoice Details</CardTitle>
                  <span className="text-xs text-muted-foreground">
                    Bill From: <strong className="text-foreground">{companyDetails.name}</strong> (Bengaluru)
                  </span>
                </div>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="invoiceNumber">Invoice #</Label>
                  <Input
                    id="invoiceNumber"
                    placeholder="INV-PRMIND-001"
                    value={invoice.invoiceNumber}
                    onChange={(e) =>
                      setInvoice((prev) => ({
                        ...prev,
                        invoiceNumber: e.target.value,
                      }))
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    Previous bill:{" "}
                    <span className="font-medium text-foreground">
                      {previousInvoiceNumber || "None yet"}
                    </span>
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="invoiceDate">Issue Date</Label>
                  <Input
                    id="invoiceDate"
                    type="date"
                    value={invoice.invoiceDate}
                    onChange={(e) =>
                      setInvoice((prev) => ({
                        ...prev,
                        invoiceDate: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={invoice.dueDate}
                    onChange={(e) =>
                      setInvoice((prev) => ({
                        ...prev,
                        dueDate: e.target.value,
                      }))
                    }
                  />
                </div>
              </CardContent>
            </Card>

            {/* Bill To */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>Bill To</CardTitle>
                  <span className="text-xs font-medium text-orange-700">
                    {isKarnataka
                      ? "Karnataka: CGST (2.5%) + SGST (2.5%)"
                      : "Outside Karnataka: IGST (5%)"}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="billToName">Customer / Business Name</Label>
                    <Input
                      id="billToName"
                      placeholder="Enter customer name"
                      value={invoice.billTo.name}
                      onChange={(e) => updateBillTo("name", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="billToPhone">Phone</Label>
                    <Input
                      id="billToPhone"
                      type="tel"
                      placeholder="+91 98XXXXXXXX"
                      value={invoice.billTo.phone}
                      onChange={(e) => updateBillTo("phone", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="billToEmail">Email</Label>
                    <Input
                      id="billToEmail"
                      type="email"
                      placeholder="customer@example.com"
                      value={invoice.billTo.email}
                      onChange={(e) => updateBillTo("email", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="billToGst">GST Number</Label>
                    <Input
                      id="billToGst"
                      placeholder="Optional GSTIN"
                      value={invoice.billTo.gstNumber}
                      onChange={(e) => updateBillTo("gstNumber", e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="billToAddress">Address</Label>
                  <Textarea
                    id="billToAddress"
                    className="min-h-14"
                    placeholder="Street, area, landmark"
                    value={invoice.billTo.address}
                    onChange={(e) => updateBillTo("address", e.target.value)}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="billToPincode">VRL Pincode</Label>
                      <a
                        href="https://www.vrlgroup.in/Branch"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-orange-700 hover:underline"
                      >
                        VRL Finder
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <Input
                      id="billToPincode"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="6-digit pincode"
                      value={invoice.billTo.pincode}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 6);
                        updateBillTo("pincode", digitsOnly);
                      }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="billToCity">City</Label>
                    <Input
                      id="billToCity"
                      placeholder={fetchingCity ? "Fetching city..." : "City"}
                      value={invoice.billTo.city}
                      onChange={(e) => updateBillTo("city", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="billToState">State (Place of Supply)</Label>
                    <Input
                      id="billToState"
                      placeholder="e.g. Karnataka"
                      value={invoice.billTo.state}
                      onChange={(e) => updateBillTo("state", e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

          {/* Line Items */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Line Items</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addLineItem}
                className="inline-flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                Add Item
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {invoice.lineItems.map((item, idx) => {
                const amount = (Number(item.quantity) || 0) * (Number(item.rate) || 0);
                const taxableValue = amount / 1.05;
                const gstAmount = amount - taxableValue;

                return (
                  <div
                    key={item.id}
                    className="space-y-4 rounded-lg border border-border bg-background p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Item #{idx + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={invoice.lineItems.length <= 1}
                        onClick={() => removeLineItem(item.id)}
                        className="h-8 gap-1 px-2 text-xs text-muted-foreground hover:text-destructive"
                        aria-label={`Delete item ${idx + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </Button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-12">
                      <div className="space-y-1.5 sm:col-span-8">
                        <Label>Product / Description</Label>
                        <ProductCombobox
                          value={
                            item.model && item.description
                              ? `${item.model} — ${item.description}`
                              : item.description
                          }
                          onSelect={(product) =>
                            updateLineItem(item.id, {
                              description: product.description,
                              model: product.model,
                            })
                          }
                        />
                      </div>

                      <div className="space-y-1.5 sm:col-span-4">
                        <Label>Model</Label>
                        <Input
                          value={item.model}
                          readOnly
                          placeholder="Auto-filled"
                          className="bg-muted"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Quantity</Label>
                        <Input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            updateLineItem(item.id, {
                              quantity: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label>Rate per Unit (₹ incl. GST)</Label>
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          value={item.rate}
                          onChange={(e) =>
                            updateLineItem(item.id, {
                              rate: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                        />
                      </div>
                    </div>

                    {/* Per-Item GST Bifurcation Strip */}
                    <div
                      className={`grid gap-3 rounded-md bg-muted/50 px-3.5 py-2.5 text-xs ${
                        isKarnataka ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"
                      }`}
                    >
                      <div>
                        <p className="text-muted-foreground">Taxable (Excl. GST)</p>
                        <p className="mt-0.5 font-semibold text-foreground">
                          {formatInrDecimal(taxableValue)}
                        </p>
                      </div>
                      {isKarnataka ? (
                        <>
                          <div>
                            <p className="text-muted-foreground">CGST (2.5%)</p>
                            <p className="mt-0.5 font-semibold text-foreground">
                              {formatInrDecimal(gstAmount / 2)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">SGST (2.5%)</p>
                            <p className="mt-0.5 font-semibold text-foreground">
                              {formatInrDecimal(gstAmount / 2)}
                            </p>
                          </div>
                        </>
                      ) : (
                        <div>
                          <p className="text-muted-foreground">IGST (5%)</p>
                          <p className="mt-0.5 font-semibold text-foreground">
                            {formatInrDecimal(gstAmount)}
                          </p>
                        </div>
                      )}
                      <div className="sm:text-right">
                        <p className="text-muted-foreground">Total (Incl. GST)</p>
                        <p className="mt-0.5 text-sm font-bold text-foreground">
                          {formatInrDecimal(amount)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addLineItem}
                className="inline-flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                Add Another Item
              </Button>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Notes / Terms &amp; Conditions</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={4}
                placeholder="Payment terms, warranty details, transport instructions..."
                value={invoice.notes}
                onChange={(e) =>
                  setInvoice((prev) => ({ ...prev, notes: e.target.value }))
                }
              />
            </CardContent>
          </Card>
        </div>

        {/* Sticky Summary Sidebar */}
        <Card className="lg:sticky lg:top-6">
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Subtotal (excl. GST)</dt>
                <dd className="font-medium">{formatInrDecimal(subtotalExclGst)}</dd>
              </div>
              {isKarnataka ? (
                <>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">CGST (2.5%)</dt>
                    <dd className="font-medium">{formatInrDecimal(cgst)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">SGST (2.5%)</dt>
                    <dd className="font-medium">{formatInrDecimal(sgst)}</dd>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">IGST (5%)</dt>
                  <dd className="font-medium">{formatInrDecimal(igst)}</dd>
                </div>
              )}
              <Separator />
              <div className="flex items-center justify-between text-base font-bold">
                <dt>Total (incl. GST)</dt>
                <dd>{formatInrDecimal(total)}</dd>
              </div>
            </dl>

            <div className="space-y-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                className="w-full justify-center gap-2"
                onClick={() => setActiveTab("preview")}
              >
                <Eye className="h-4 w-4" />
                A4 Preview
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full justify-center gap-2"
                disabled={saving}
                onClick={() => saveInvoiceToDb(false)}
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Invoice"}
              </Button>

              <Button
                type="button"
                className="w-full justify-center gap-2 bg-orange-700 text-white hover:bg-orange-800"
                disabled={exporting}
                onClick={downloadPDF}
              >
                <Download className="h-4 w-4" />
                {exporting ? "Generating PDF..." : "Download PDF"}
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full justify-center gap-2 text-muted-foreground"
                onClick={handleReset}
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      )}

      {/* Printable A4 Preview Tab */}
      {activeTab === "preview" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveTab("editor")}
            >
              ← Back to Editor
            </Button>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={() => saveInvoiceToDb(false)}
                className="gap-1.5"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Invoice"}
              </Button>
              <Button
                type="button"
                size="sm"
                className="gap-1.5 bg-orange-700 text-white hover:bg-orange-800"
                disabled={exporting}
                onClick={downloadPDF}
              >
                <Download className="h-4 w-4" />
                {exporting ? "Generating PDF..." : "Download PDF"}
              </Button>
            </div>
          </div>
          <InvoicePreview
            invoice={invoice}
            subtotalExclGst={subtotalExclGst}
            tax={tax}
            total={total}
            isKarnataka={isKarnataka}
          />
        </div>
      )}

      {/* Offscreen Preview for PDF Capture when on Editor/History tab */}
      {activeTab !== "preview" && isCapturingPdf && (
        <div className="pointer-events-none fixed -left-[9999px] top-0 w-[794px]">
          <InvoicePreview
            invoice={invoice}
            subtotalExclGst={subtotalExclGst}
            tax={tax}
            total={total}
            isKarnataka={isKarnataka}
          />
        </div>
      )}

      {/* Saved Invoices History Tab */}
      {activeTab === "history" && (
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Saved Invoices</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              All generated bills are stored in PostgreSQL for future lookup and PDF re-download.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search invoice #, name, city..."
              value={historySearch}
              onChange={(e) => {
                setHistorySearch(e.target.value);
                fetchSavedInvoices(e.target.value);
              }}
              className="pl-8"
            />
          </div>
        </CardHeader>
        <CardContent>
          {loadingHistory ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Loading saved invoices...
            </p>
          ) : savedInvoices.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No saved invoices yet. Click Save Invoice or Download PDF to record your first bill.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2.5">Invoice #</th>
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5">Customer</th>
                    <th className="px-3 py-2.5">Place of Supply</th>
                    <th className="px-3 py-2.5 text-right">Total</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {savedInvoices.map((rec) => (
                    <tr key={rec.id} className="hover:bg-muted/40">
                      <td className="px-3 py-2.5 font-semibold">
                        {rec.invoiceNumber}
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground">
                        {rec.invoiceDate}
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-medium">{rec.billToName}</p>
                        {rec.billToCity && (
                          <p className="text-xs text-muted-foreground">
                            {rec.billToCity}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {rec.billToState} (
                        {rec.isKarnataka ? "CGST+SGST" : "IGST 5%"})
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold">
                        {formatInrDecimal(rec.totalAmount)}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          {rec.pdfPath && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleDownloadStoredPdf(rec.id, rec.invoiceNumber)
                              }
                              className="inline-flex items-center gap-1"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Stored PDF
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleLoadSavedInvoice(rec)}
                          >
                            Load &amp; Preview
                          </Button>
                          {rec.status === "CANCELLED" ? (
                            <span className="rounded bg-destructive/10 px-2 py-1 text-[10px] font-semibold text-destructive">
                              CANCELLED
                            </span>
                          ) : (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleCancelSavedInvoice(rec.id, rec.invoiceNumber)
                              }
                            >
                              Cancel
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              handleDeleteSavedInvoice(rec.id, rec.invoiceNumber)
                            }
                            aria-label={`Delete ${rec.invoiceNumber}`}
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
      )}

      {/* Confirm Clear After PDF Download */}
      <AlertDialog open={showClearPrompt} onOpenChange={setShowClearPrompt}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear form for a new invoice?</AlertDialogTitle>
            <AlertDialogDescription>
              {invoice.invoiceNumber}.pdf has been downloaded. Would you like to clear
              all fields and start{" "}
              <span className="font-semibold text-foreground">
                {getNextInvoiceNumber(invoice.invoiceNumber)}
              </span>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Current Details</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setInvoice(
                  createInitialInvoice(getNextInvoiceNumber(invoice.invoiceNumber))
                );
                setActiveTab("editor");
                setShowClearPrompt(false);
                toast.success("Form cleared for new invoice");
              }}
            >
              Clear &amp; Start New
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
