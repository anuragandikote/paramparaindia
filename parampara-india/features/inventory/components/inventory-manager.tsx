"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Boxes,
  Plus,
  ArrowUpDown,
  Wrench,
  FileBarChart2,
  Download,
  ClipboardList,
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

const STOVE_MODELS = ["W1", "W1A", "W2", "W3", "W4", "W6", "W8"] as const;
const VOLTAGE_OPTIONS = ["12V DC", "24V DC", "230V AC", "N/A", "CUSTOM"] as const;
const WATTAGE_OPTIONS = [
  "12W",
  "18W",
  "24W",
  "30W",
  "36W",
  "48W",
  "60W",
  "133W",
  "150W",
  "N/A",
  "CUSTOM",
] as const;

interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
}

interface RegisterRow {
  id: string;
  sku: string;
  name: string;
  type: "RAW_MATERIAL" | "SUB_ASSEMBLY" | "FINISHED_GOOD" | "PACKAGING" | "CONSUMABLE";
  unit: string;
  categoryId: string | null;
  categoryName: string;
  compatibleModels: string[];
  linkedModel: string | null;
  voltage: string | null;
  wattage: string | null;
  preferredVendorName: string | null;
  openingStock: number;
  stockReceived: number;
  stockConsumed: number;
  stockAdjusted: number;
  currentQuantity: number;
  avgUnitCost: number;
  totalValuation: number;
  reorderLevel: number;
  isLowStock: boolean;
}

interface RegisterSummary {
  totalItems: number;
  lowStockCount: number;
  totalValuation: number;
  finishedGoodsValuation: number;
  componentsValuation: number;
  valuationByCategory: Array<{
    category: string;
    itemCount: number;
    totalUnits: number;
    totalValuation: number;
  }>;
}

interface InventoryItemDetail {
  id: string;
  sku: string;
  name: string;
  type: string;
  unit: string;
  bomParents: Array<{
    componentItemId: string;
    quantityRequired: string | number;
    wastagePercent: string | number;
  }>;
}

interface MovementRecord {
  id: string;
  movementType: string;
  quantityDelta: string | number;
  unitCost: string | number;
  totalCost: string | number;
  balanceQtyAfter: string | number;
  referenceType: string;
  notes: string | null;
  createdAt: string;
  item: {
    sku: string;
    name: string;
    unit: string;
    type: string;
    category: { name: string } | null;
  };
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join(
    "\n"
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function InventoryManager() {
  const [tab, setTab] = React.useState<
    "register" | "catalogue" | "operations" | "bom" | "reports"
  >("register");
  const [reportType, setReportType] = React.useState<
    "current" | "low-stock" | "movements" | "finished-goods" | "valuation"
  >("current");

  const [categories, setCategories] = React.useState<CategoryRecord[]>([]);
  const [vendors, setVendors] = React.useState<Array<{ id: string; name: string }>>([]);
  const [register, setRegister] = React.useState<RegisterRow[]>([]);
  const [summary, setSummary] = React.useState<RegisterSummary | null>(null);
  const [itemsDetail, setItemsDetail] = React.useState<InventoryItemDetail[]>([]);
  const [movements, setMovements] = React.useState<MovementRecord[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [search, setSearch] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("ALL");

  // Catalogue creation state
  const [newItem, setNewItem] = React.useState({
    sku: "",
    name: "",
    categoryId: "",
    type: "RAW_MATERIAL",
    unit: "pcs",
    linkedModel: "",
    compatibleModels: [] as string[],
    voltageChoice: "12V DC",
    customVoltage: "",
    wattageChoice: "12W",
    customWattage: "",
    reorderLevel: "5",
    preferredVendorId: "",
  });

  // Stock operations state
  const [op, setOp] = React.useState({
    itemId: "",
    operation: "OPENING_STOCK",
    quantity: "1",
    unitCost: "0",
    notes: "",
  });

  // BOM state
  const [bomParentId, setBomParentId] = React.useState("");
  const [bomLines, setBomLines] = React.useState<
    Array<{ componentItemId: string; quantityRequired: string; wastagePercent: string }>
  >([]);

  // Movement report filters
  const [movItemFilter, setMovItemFilter] = React.useState("ALL");
  const [movTypeFilter, setMovTypeFilter] = React.useState("ALL");

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, vRes, rRes, iRes, mRes] = await Promise.all([
        fetch("/api/inventory/categories"),
        fetch("/api/vendors"),
        fetch("/api/inventory/register"),
        fetch("/api/inventory/items"),
        fetch("/api/inventory/movements?limit=150"),
      ]);
      const [cJson, vJson, rJson, iJson, mJson] = await Promise.all([
        cRes.json(),
        vRes.json(),
        rRes.json(),
        iRes.json(),
        mRes.json(),
      ]);
      if (cJson.success) setCategories(cJson.data || []);
      if (vJson.success) setVendors(vJson.data || []);
      if (rJson.success) {
        setRegister(rJson.data?.register || []);
        setSummary(rJson.data?.summary || null);
      }
      if (iJson.success) setItemsDetail(iJson.data || []);
      if (mJson.success) setMovements(mJson.data || []);
    } catch {
      toast.error("Failed to load inventory data");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredRegister = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return register.filter((r) => {
      if (categoryFilter !== "ALL" && r.categoryId !== categoryFilter) return false;
      if (!q) return true;
      return (
        r.sku.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.categoryName.toLowerCase().includes(q) ||
        r.compatibleModels.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [register, search, categoryFilter]);

  const toggleCompatibleModel = (model: string) => {
    setNewItem((p) => ({
      ...p,
      compatibleModels: p.compatibleModels.includes(model)
        ? p.compatibleModels.filter((m) => m !== model)
        : [...p.compatibleModels, model],
    }));
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const voltage =
      newItem.voltageChoice === "CUSTOM"
        ? newItem.customVoltage.trim()
        : newItem.voltageChoice === "N/A"
          ? null
          : newItem.voltageChoice;
    const wattage =
      newItem.wattageChoice === "CUSTOM"
        ? newItem.customWattage.trim()
        : newItem.wattageChoice === "N/A"
          ? null
          : newItem.wattageChoice;

    try {
      const res = await fetch("/api/inventory/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: newItem.sku,
          name: newItem.name,
          categoryId: newItem.categoryId || null,
          type: newItem.type,
          unit: newItem.unit,
          linkedModel: newItem.linkedModel.trim() || null,
          compatibleModels: newItem.compatibleModels,
          voltage,
          wattage,
          reorderLevel: Number(newItem.reorderLevel) || 0,
          preferredVendorId: newItem.preferredVendorId || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to create inventory item");
        return;
      }
      toast.success(`Created ${newItem.name}`);
      setNewItem((p) => ({
        ...p,
        sku: "",
        name: "",
        linkedModel: "",
        compatibleModels: [],
      }));
      await loadData();
    } catch {
      toast.error("Network error");
    }
  };

  const handleOperation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!op.itemId) {
      toast.error("Please select an item");
      return;
    }
    if (!op.notes.trim()) {
      toast.error("A reason / note is required for every stock operation");
      return;
    }
    try {
      const res = await fetch("/api/inventory/adjustments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: op.itemId,
          operation: op.operation,
          quantity: Number(op.quantity),
          unitCost: Number(op.unitCost) || 0,
          notes: op.notes.trim(),
          idempotencyKey: `${op.operation}-${op.itemId}-${Date.now()}`,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Stock operation failed");
        return;
      }
      toast.success("Stock movement recorded");
      setOp((p) => ({ ...p, notes: "" }));
      await loadData();
    } catch {
      toast.error("Network error");
    }
  };

  const handleSelectBomParent = (parentId: string) => {
    setBomParentId(parentId);
    const parent = itemsDetail.find((i) => i.id === parentId);
    if (parent && parent.bomParents.length > 0) {
      setBomLines(
        parent.bomParents.map((b) => ({
          componentItemId: b.componentItemId,
          quantityRequired: String(b.quantityRequired),
          wastagePercent: String(b.wastagePercent),
        }))
      );
    } else {
      setBomLines([{ componentItemId: "", quantityRequired: "1", wastagePercent: "0" }]);
    }
  };

  const handleSaveBom = async () => {
    if (!bomParentId) return;
    const valid = bomLines.filter(
      (b) => b.componentItemId && Number(b.quantityRequired) > 0
    );
    try {
      const res = await fetch(`/api/inventory/items/${bomParentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bomLines: valid.map((b) => ({
            componentItemId: b.componentItemId,
            quantityRequired: Number(b.quantityRequired),
            wastagePercent: Number(b.wastagePercent) || 0,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to save BOM");
        return;
      }
      toast.success("Bill of Materials updated");
      loadData();
    } catch {
      toast.error("Network error");
    }
  };

  const filteredMovements = React.useMemo(() => {
    return movements.filter((m) => {
      if (movItemFilter !== "ALL" && m.item.sku !== movItemFilter) return false;
      if (movTypeFilter !== "ALL" && m.movementType !== movTypeFilter) return false;
      return true;
    });
  }, [movements, movItemFilter, movTypeFilter]);

  const finishedGoods = register.filter((r) => r.type === "FINISHED_GOOD");
  const lowStockItems = register.filter((r) => r.isLowStock);

  return (
    <div className="space-y-6">
      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Stock Valuation
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-bold">
              ₹{Math.round(summary.totalValuation).toLocaleString("en-IN")}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Components Valuation
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-bold text-slate-800">
              ₹{Math.round(summary.componentsValuation).toLocaleString("en-IN")}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Finished Stoves Valuation
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-bold text-emerald-700">
              ₹{Math.round(summary.finishedGoodsValuation).toLocaleString("en-IN")}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Low-Stock Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-bold text-orange-700">
              {summary.lowStockCount} / {summary.totalItems}
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          variant={tab === "register" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("register")}
        >
          <ClipboardList className="mr-1.5 h-4 w-4" />
          Stock Register
        </Button>
        <Button
          variant={tab === "catalogue" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("catalogue")}
        >
          <Boxes className="mr-1.5 h-4 w-4" />
          Component &amp; Stove Catalogue
        </Button>
        <Button
          variant={tab === "operations" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("operations")}
        >
          <ArrowUpDown className="mr-1.5 h-4 w-4" />
          Stock Operations
        </Button>
        <Button
          variant={tab === "bom" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("bom")}
        >
          <Wrench className="mr-1.5 h-4 w-4" />
          Product BOM
        </Button>
        <Button
          variant={tab === "reports" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("reports")}
        >
          <FileBarChart2 className="mr-1.5 h-4 w-4" />
          Reports
        </Button>
      </div>

      {tab === "register" && (
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base">
              Stock Register ({filteredRegister.length})
            </CardTitle>
            <div className="flex flex-wrap gap-2">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search SKU, item, model..."
                className="w-56"
              />
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Categories</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {loading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Loading stock register...
              </p>
            ) : filteredRegister.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No inventory items yet. Add components or finished stoves in the Catalogue tab.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Item Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Compatible</TableHead>
                    <TableHead className="text-right">Opening</TableHead>
                    <TableHead className="text-right">Received</TableHead>
                    <TableHead className="text-right">Consumed</TableHead>
                    <TableHead className="text-right">Adjusted</TableHead>
                    <TableHead className="text-right">Available</TableHead>
                    <TableHead className="text-right">Avg Cost</TableHead>
                    <TableHead className="text-right">Valuation</TableHead>
                    <TableHead className="text-right">Reorder</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegister.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs">{r.sku}</TableCell>
                      <TableCell>
                        <div className="font-medium">{r.name}</div>
                        {(r.voltage || r.wattage) && (
                          <div className="text-[11px] text-muted-foreground">
                            {[r.voltage, r.wattage].filter(Boolean).join(" · ")}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-xs">{r.categoryName}</TableCell>
                      <TableCell className="text-xs">
                        {r.compatibleModels.length > 0
                          ? r.compatibleModels.join(", ")
                          : r.linkedModel || "—"}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs">
                        {r.openingStock}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-emerald-700">
                        +{r.stockReceived}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-orange-700">
                        -{r.stockConsumed}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs">
                        {r.stockAdjusted >= 0 ? `+${r.stockAdjusted}` : r.stockAdjusted}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold">
                        <span className={r.isLowStock ? "text-destructive" : ""}>
                          {r.currentQuantity} {r.unit}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs">
                        ₹{r.avgUnitCost.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right font-mono font-medium">
                        ₹{Math.round(r.totalValuation).toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs">
                        {r.reorderLevel}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "catalogue" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Add Component or Finished Stove SKU
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateItem} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <Label>SKU *</Label>
                  <Input
                    value={newItem.sku}
                    onChange={(e) => setNewItem((p) => ({ ...p, sku: e.target.value }))}
                    placeholder="e.g. BLW-12V-24W-W1"
                    required
                  />
                </div>
                <div>
                  <Label>Component / Stove Name *</Label>
                  <Input
                    value={newItem.name}
                    onChange={(e) => setNewItem((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. 12V Blower (24W)"
                    required
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select
                    value={newItem.categoryId}
                    onValueChange={(v) => setNewItem((p) => ({ ...p, categoryId: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category..." />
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
                  <Label>Inventory Type</Label>
                  <Select
                    value={newItem.type}
                    onValueChange={(v) => setNewItem((p) => ({ ...p, type: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="RAW_MATERIAL">Purchased Component</SelectItem>
                      <SelectItem value="SUB_ASSEMBLY">Sub-Assembly / Bundle</SelectItem>
                      <SelectItem value="FINISHED_GOOD">Finished Stove</SelectItem>
                      <SelectItem value="PACKAGING">Packaging</SelectItem>
                      <SelectItem value="CONSUMABLE">Consumable</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <Label>Unit</Label>
                  <Input
                    value={newItem.unit}
                    onChange={(e) => setNewItem((p) => ({ ...p, unit: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Voltage (Blowers / Adapters)</Label>
                  <Select
                    value={newItem.voltageChoice}
                    onValueChange={(v) => setNewItem((p) => ({ ...p, voltageChoice: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {VOLTAGE_OPTIONS.map((v) => (
                        <SelectItem key={v} value={v}>
                          {v}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {newItem.voltageChoice === "CUSTOM" && (
                    <Input
                      className="mt-2"
                      placeholder="Custom voltage..."
                      value={newItem.customVoltage}
                      onChange={(e) =>
                        setNewItem((p) => ({ ...p, customVoltage: e.target.value }))
                      }
                    />
                  )}
                </div>
                <div>
                  <Label>Wattage (Selectable or Custom)</Label>
                  <Select
                    value={newItem.wattageChoice}
                    onValueChange={(v) => setNewItem((p) => ({ ...p, wattageChoice: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {WATTAGE_OPTIONS.map((w) => (
                        <SelectItem key={w} value={w}>
                          {w}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {newItem.wattageChoice === "CUSTOM" && (
                    <Input
                      className="mt-2"
                      placeholder="Custom wattage (e.g. 42W)"
                      value={newItem.customWattage}
                      onChange={(e) =>
                        setNewItem((p) => ({ ...p, customWattage: e.target.value }))
                      }
                    />
                  )}
                </div>
                <div>
                  <Label>Preferred Vendor</Label>
                  <Select
                    value={newItem.preferredVendorId || "NONE"}
                    onValueChange={(v) =>
                      setNewItem((p) => ({
                        ...p,
                        preferredVendorId: v === "NONE" ? "" : v,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Optional" />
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
                  <Label>Reorder Level</Label>
                  <Input
                    type="number"
                    min="0"
                    value={newItem.reorderLevel}
                    onChange={(e) =>
                      setNewItem((p) => ({ ...p, reorderLevel: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Compatible Stove Models (tracked separately per SKU)</Label>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {STOVE_MODELS.map((m) => {
                      const active = newItem.compatibleModels.includes(m);
                      return (
                        <Button
                          key={m}
                          type="button"
                          size="sm"
                          variant={active ? "default" : "outline"}
                          onClick={() => toggleCompatibleModel(m)}
                        >
                          {m}
                        </Button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <Label>Linked Invoice Model (Finished Stoves Only)</Label>
                  <Input
                    value={newItem.linkedModel}
                    onChange={(e) =>
                      setNewItem((p) => ({ ...p, linkedModel: e.target.value }))
                    }
                    placeholder="e.g. W1, W1A, W2 (matches Invoice line model)"
                  />
                </div>
              </div>

              <Button type="submit">
                <Plus className="mr-2 h-4 w-4" />
                Save Inventory SKU
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "operations" && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="text-base">
              Record Stock Operation (Opening, Adjustment, Damage, Return, Verification)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleOperation} className="space-y-4">
              <div>
                <Label>Inventory Item *</Label>
                <Select
                  value={op.itemId}
                  onValueChange={(v) => setOp((p) => ({ ...p, itemId: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select item..." />
                  </SelectTrigger>
                  <SelectContent>
                    {register.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.sku} — {r.name} (On hand: {r.currentQuantity} {r.unit})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <Label>Operation Type *</Label>
                  <Select
                    value={op.operation}
                    onValueChange={(v) => setOp((p) => ({ ...p, operation: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPENING_STOCK">Opening Stock Entry</SelectItem>
                      <SelectItem value="ADJUSTMENT_IN">Stock Adjustment (+)</SelectItem>
                      <SelectItem value="ADJUSTMENT_OUT">Stock Adjustment (-)</SelectItem>
                      <SelectItem value="DAMAGED">Damaged Stock (-)</SelectItem>
                      <SelectItem value="PURCHASE_RETURN">Purchase Return (-)</SelectItem>
                      <SelectItem value="SUPPLIER_RETURN">Supplier Return (-)</SelectItem>
                      <SelectItem value="PHYSICAL_VERIFICATION">
                        Physical Stock Verification (Count)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>
                    {op.operation === "PHYSICAL_VERIFICATION"
                      ? "Counted Qty *"
                      : "Quantity *"}
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.001"
                    value={op.quantity}
                    onChange={(e) => setOp((p) => ({ ...p, quantity: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label>Unit Cost (₹, for Stock In)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={op.unitCost}
                    disabled={
                      op.operation !== "OPENING_STOCK" && op.operation !== "ADJUSTMENT_IN"
                    }
                    onChange={(e) => setOp((p) => ({ ...p, unitCost: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <Label>Reason / Audit Note *</Label>
                <Input
                  value={op.notes}
                  onChange={(e) => setOp((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Mandatory reason for adjustment / verification"
                  required
                />
              </div>
              <Button type="submit">Post Stock Movement</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "bom" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Bill of Materials (Finished Stoves &amp; Blower+Adapter Bundles)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-w-sm">
              <Label>Finished Stove or Bundle SKU</Label>
              <Select value={bomParentId} onValueChange={handleSelectBomParent}>
                <SelectTrigger>
                  <SelectValue placeholder="Select parent SKU..." />
                </SelectTrigger>
                <SelectContent>
                  {register
                    .filter(
                      (r) => r.type === "FINISHED_GOOD" || r.type === "SUB_ASSEMBLY"
                    )
                    .map((fg) => (
                      <SelectItem key={fg.id} value={fg.id}>
                        {fg.sku} — {fg.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            {bomParentId && (
              <div className="space-y-3">
                {bomLines.map((line, idx) => (
                  <div key={idx} className="grid gap-2 sm:grid-cols-12">
                    <div className="sm:col-span-6">
                      <Select
                        value={line.componentItemId}
                        onValueChange={(v) =>
                          setBomLines((p) =>
                            p.map((r, i) =>
                              i === idx ? { ...r, componentItemId: v } : r
                            )
                          )
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select component..." />
                        </SelectTrigger>
                        <SelectContent>
                          {register
                            .filter((r) => r.id !== bomParentId)
                            .map((c) => (
                              <SelectItem key={c.id} value={c.id}>
                                {c.sku} — {c.name} ({c.unit})
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="sm:col-span-3">
                      <Input
                        type="number"
                        min="0.001"
                        step="0.001"
                        placeholder="Qty required"
                        value={line.quantityRequired}
                        onChange={(e) =>
                          setBomLines((p) =>
                            p.map((r, i) =>
                              i === idx ? { ...r, quantityRequired: e.target.value } : r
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
                        placeholder="Wastage %"
                        value={line.wastagePercent}
                        onChange={(e) =>
                          setBomLines((p) =>
                            p.map((r, i) =>
                              i === idx ? { ...r, wastagePercent: e.target.value } : r
                            )
                          )
                        }
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setBomLines((p) => p.filter((_, i) => i !== idx))
                        }
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setBomLines((p) => [
                        ...p,
                        { componentItemId: "", quantityRequired: "1", wastagePercent: "0" },
                      ])
                    }
                  >
                    <Plus className="mr-1 h-4 w-4" />
                    Add Component
                  </Button>
                  <Button type="button" size="sm" onClick={handleSaveBom}>
                    Save BOM
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "reports" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["current", "Current Stock"],
                  ["low-stock", `Low Stock (${lowStockItems.length})`],
                  ["movements", "Component Movements"],
                  ["finished-goods", `Finished Goods (${finishedGoods.length})`],
                  ["valuation", "Inventory Valuation"],
                ] as const
              ).map(([key, label]) => (
                <Button
                  key={key}
                  size="sm"
                  variant={reportType === key ? "default" : "outline"}
                  onClick={() => setReportType(key)}
                >
                  {label}
                </Button>
              ))}
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                if (reportType === "valuation" && summary) {
                  downloadCsv(
                    "inventory-valuation-report.csv",
                    ["Category", "Items", "Total Units", "Total Valuation (INR)"],
                    summary.valuationByCategory.map((c) => [
                      c.category,
                      c.itemCount,
                      c.totalUnits,
                      c.totalValuation.toFixed(2),
                    ])
                  );
                } else if (reportType === "movements") {
                  downloadCsv(
                    "stock-movements-report.csv",
                    ["SKU", "Item", "Type", "Qty Delta", "Unit Cost", "Balance After", "Notes"],
                    filteredMovements.map((m) => [
                      m.item.sku,
                      m.item.name,
                      m.movementType,
                      Number(m.quantityDelta),
                      Number(m.unitCost),
                      Number(m.balanceQtyAfter),
                      m.notes || "",
                    ])
                  );
                } else {
                  const rows =
                    reportType === "low-stock"
                      ? lowStockItems
                      : reportType === "finished-goods"
                        ? finishedGoods
                        : register;
                  downloadCsv(
                    `${reportType}-report.csv`,
                    ["SKU", "Item", "Category", "On Hand", "Reorder Level", "Avg Cost", "Valuation"],
                    rows.map((r) => [
                      r.sku,
                      r.name,
                      r.categoryName,
                      r.currentQuantity,
                      r.reorderLevel,
                      r.avgUnitCost.toFixed(2),
                      r.totalValuation.toFixed(2),
                    ])
                  );
                }
              }}
            >
              <Download className="mr-1.5 h-4 w-4" />
              Export CSV
            </Button>
          </div>

          {reportType === "valuation" && summary && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Inventory Valuation Report by Category
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">SKUs</TableHead>
                      <TableHead className="text-right">Total Units</TableHead>
                      <TableHead className="text-right">Valuation (INR)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.valuationByCategory.map((c) => (
                      <TableRow key={c.category}>
                        <TableCell className="font-medium">{c.category}</TableCell>
                        <TableCell className="text-right">{c.itemCount}</TableCell>
                        <TableCell className="text-right font-mono">
                          {c.totalUnits}
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold">
                          ₹{Math.round(c.totalValuation).toLocaleString("en-IN")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {reportType === "movements" && (
            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base">Component &amp; Stock Movement Report</CardTitle>
                <div className="flex gap-2">
                  <Select value={movItemFilter} onValueChange={setMovItemFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="All Items" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Items</SelectItem>
                      {register.map((r) => (
                        <SelectItem key={r.id} value={r.sku}>
                          {r.sku} — {r.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={movTypeFilter} onValueChange={setMovTypeFilter}>
                    <SelectTrigger className="w-44">
                      <SelectValue placeholder="All Movements" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Movement Types</SelectItem>
                      <SelectItem value="OPENING_STOCK">Opening Stock</SelectItem>
                      <SelectItem value="PURCHASE_RECEIPT">Purchase Receipt</SelectItem>
                      <SelectItem value="ASSEMBLY_CONSUME">Assembly Consume</SelectItem>
                      <SelectItem value="ASSEMBLY_OUTPUT">Assembly Output</SelectItem>
                      <SelectItem value="SALE_DEDUCTION">Sale Deduction</SelectItem>
                      <SelectItem value="DAMAGED">Damaged</SelectItem>
                      <SelectItem value="PHYSICAL_VERIFICATION">Physical Verification</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>SKU / Item</TableHead>
                      <TableHead>Movement</TableHead>
                      <TableHead className="text-right">Delta</TableHead>
                      <TableHead className="text-right">Unit Cost</TableHead>
                      <TableHead className="text-right">Balance After</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMovements.map((m) => {
                      const d = Number(m.quantityDelta);
                      return (
                        <TableRow key={m.id}>
                          <TableCell>
                            <div className="font-medium">{m.item.name}</div>
                            <div className="text-xs text-muted-foreground font-mono">
                              {m.item.sku}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-[10px]">
                              {m.movementType}
                            </Badge>
                          </TableCell>
                          <TableCell
                            className={`text-right font-mono font-semibold ${
                              d >= 0 ? "text-emerald-700" : "text-orange-700"
                            }`}
                          >
                            {d >= 0 ? `+${d}` : d} {m.item.unit}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            ₹{Number(m.unitCost).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {Number(m.balanceQtyAfter)} {m.item.unit}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {m.notes || m.referenceType}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {(reportType === "current" ||
            reportType === "low-stock" ||
            reportType === "finished-goods") && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {reportType === "low-stock"
                    ? "Low-Stock Report"
                    : reportType === "finished-goods"
                      ? "Finished Goods Report"
                      : "Current Stock Report"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>SKU</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Available</TableHead>
                      <TableHead className="text-right">Reorder Level</TableHead>
                      <TableHead className="text-right">Avg Cost</TableHead>
                      <TableHead className="text-right">Valuation</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(reportType === "low-stock"
                      ? lowStockItems
                      : reportType === "finished-goods"
                        ? finishedGoods
                        : register
                    ).map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-mono text-xs">{r.sku}</TableCell>
                        <TableCell className="font-medium">{r.name}</TableCell>
                        <TableCell className="text-xs">{r.categoryName}</TableCell>
                        <TableCell className="text-right font-mono font-semibold">
                          {r.currentQuantity} {r.unit}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {r.reorderLevel}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          ₹{r.avgUnitCost.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          ₹{Math.round(r.totalValuation).toLocaleString("en-IN")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
