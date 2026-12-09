"use client";

import * as React from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Hammer, AlertTriangle, CheckCircle2, RotateCcw } from "lucide-react";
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

interface BomLineInfo {
  id: string;
  componentItemId: string;
  quantityRequired: string | number;
  wastagePercent: string | number;
  isOptional: boolean;
  version: number;
  effectiveDate: string;
  componentItem: {
    id: string;
    sku: string;
    name: string;
    unit: string;
    balance: {
      quantityOnHand: string | number;
      avgUnitCost: string | number;
    } | null;
  };
}

interface FinishedGoodOption {
  id: string;
  sku: string;
  name: string;
  linkedModel: string | null;
  unit: string;
  balance: {
    quantityOnHand: string | number;
    avgUnitCost: string | number;
    totalValue: string | number;
  } | null;
  bomParents: BomLineInfo[];
}

interface AssemblyOrderRecord {
  id: string;
  orderNumber: string;
  bomVersion: number;
  assemblyDate: string;
  quantityPlanned: number;
  quantityCompleted: number;
  status: string;
  laborCost: string | number;
  overheadCost: string | number;
  totalComponentCost: string | number;
  totalManufacturingCost: string | number;
  totalUnitCost: string | number;
  finishedItem: { sku: string; name: string; linkedModel: string | null };
  createdBy?: { name: string | null; email: string | null };
  consumptions: Array<{
    id: string;
    quantityConsumed: string | number;
    unitCostSnapshot: string | number;
    totalCost: string | number;
    componentItem: { sku: string; name: string; unit: string };
  }>;
}

function nextAsmNumber(prev?: string | null) {
  if (!prev) return "ASM-001";
  const m = prev.match(/^(.*?)(\d+)$/);
  if (!m) return "ASM-001";
  return `${m[1]}${String(Number(m[2]) + 1).padStart(m[2].length, "0")}`;
}

export function AssemblyManager() {
  const [finishedGoods, setFinishedGoods] = React.useState<FinishedGoodOption[]>([]);
  const [orders, setOrders] = React.useState<AssemblyOrderRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);

  const [orderNumber, setOrderNumber] = React.useState("ASM-001");
  const [finishedItemId, setFinishedItemId] = React.useState("");
  const [quantityPlanned, setQuantityPlanned] = React.useState("1");
  const [assemblyDate, setAssemblyDate] = React.useState(() =>
    format(new Date(), "yyyy-MM-dd")
  );
  const [laborCost, setLaborCost] = React.useState("0");
  const [overheadCost, setOverheadCost] = React.useState("0");
  const [overheadMethod, setOverheadMethod] = React.useState<
    "DIRECT" | "UNITS" | "LABOR"
  >("DIRECT");
  const [sharedOverheadPool, setSharedOverheadPool] = React.useState("0");
  const [sharedTotalBasis, setSharedTotalBasis] = React.useState("1");
  const [includedOptionalIds, setIncludedOptionalIds] = React.useState<string[]>([]);
  const [notes, setNotes] = React.useState("");

  const loadAll = React.useCallback(async () => {
    setLoading(true);
    try {
      const [iRes, aRes] = await Promise.all([
        fetch("/api/inventory/items?type=FINISHED_GOOD"),
        fetch("/api/assembly"),
      ]);
      const [iJson, aJson] = await Promise.all([iRes.json(), aRes.json()]);
      if (iJson.success) setFinishedGoods(iJson.data || []);
      if (aJson.success) {
        setOrders(aJson.data?.orders || []);
        if (aJson.data?.lastOrderNumber) {
          setOrderNumber(nextAsmNumber(aJson.data.lastOrderNumber));
        }
      }
    } catch {
      toast.error("Failed to load assembly data");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadAll();
  }, [loadAll]);

  const selectedProduct = finishedGoods.find((f) => f.id === finishedItemId);
  const qty = Math.max(1, Number(quantityPlanned) || 1);

  const bomPreview = React.useMemo(() => {
    if (!selectedProduct) return [];
    return selectedProduct.bomParents.map((b) => {
      const included = !b.isOptional || includedOptionalIds.includes(b.componentItemId);
      const perUnit =
        Number(b.quantityRequired) * (1 + Number(b.wastagePercent || 0) / 100);
      const totalRequired = perUnit * qty;
      const available = Number(b.componentItem.balance?.quantityOnHand || 0);
      const avgCost = Number(b.componentItem.balance?.avgUnitCost || 0);
      const shortfall = included && available < totalRequired;
      const estCost = included ? totalRequired * avgCost : 0;
      return {
        ...b,
        included,
        perUnit,
        totalRequired,
        available,
        avgCost,
        shortfall,
        estCost,
      };
    });
  }, [selectedProduct, qty, includedOptionalIds]);

  const hasShortfall = bomPreview.some((b) => b.shortfall);
  const hasActiveBom = bomPreview.length > 0;
  const estComponentCost = bomPreview.reduce((s, b) => s + b.estCost, 0);
  const numLabor = Math.max(0, Number(laborCost) || 0);

  const effectiveOverhead = React.useMemo(() => {
    if (overheadMethod === "DIRECT") {
      return Math.max(0, Number(overheadCost) || 0);
    }
    const pool = Math.max(0, Number(sharedOverheadPool) || 0);
    const basis = Math.max(1, Number(sharedTotalBasis) || 1);
    const shareNumerator = overheadMethod === "UNITS" ? qty : numLabor;
    return Math.min(pool, (pool * shareNumerator) / basis);
  }, [overheadMethod, overheadCost, sharedOverheadPool, sharedTotalBasis, qty, numLabor]);

  const estTotalManufacturingCost = estComponentCost + numLabor + effectiveOverhead;
  const estUnitCost = estTotalManufacturingCost / qty;

  const handleAssemble = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!finishedItemId) {
      toast.error("Select a finished stove to assemble");
      return;
    }
    if (!hasActiveBom) {
      toast.error("Configure a BOM in Inventory → Product BOM before assembling");
      return;
    }
    if (hasShortfall) {
      toast.error("Cannot assemble: one or more components have insufficient stock");
      return;
    }

    setSubmitting(true);
    try {
      const consumptions = bomPreview
        .filter((b) => b.included)
        .map((b) => ({
          componentItemId: b.componentItemId,
          quantityConsumed: Number(b.totalRequired.toFixed(3)),
        }));

      const res = await fetch("/api/assembly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber,
          finishedItemId,
          quantityPlanned: qty,
          assemblyDate,
          laborCost: numLabor,
          overheadCost: Number(effectiveOverhead.toFixed(2)),
          notes: notes || null,
          completeImmediately: true,
          consumptions,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Failed to complete assembly");
        return;
      }
      toast.success(`Completed ${orderNumber} — added ${qty} stoves to finished stock`);
      setLaborCost("0");
      setOverheadCost("0");
      setNotes("");
      await loadAll();
    } catch {
      toast.error("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReverse = async (id: string, refNo: string) => {
    try {
      const res = await fetch(`/api/assembly/${id}/reverse`, { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Cannot reverse assembly order");
        return;
      }
      toast.success(`Reversed ${refNo} and restored components to stock`);
      await loadAll();
    } catch {
      toast.error("Network error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Finished Stock Summary */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {finishedGoods.map((fg) => (
          <Card key={fg.id}>
            <CardHeader className="pb-1.5">
              <CardTitle className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>{fg.name}</span>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {fg.linkedModel || fg.sku}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-baseline justify-between">
              <span className="font-mono text-2xl font-bold">
                {Number(fg.balance?.quantityOnHand || 0)}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                Avg: ₹{Number(fg.balance?.avgUnitCost || 0).toFixed(2)}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Assembly Register Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Hammer className="h-4 w-4 text-orange-600" />
            New Stove Assembly Order
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAssemble} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <Label>Assembly Ref # *</Label>
                <Input
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label>Stove Model *</Label>
                <Select
                  value={finishedItemId}
                  onValueChange={(v) => {
                    setFinishedItemId(v);
                    setIncludedOptionalIds([]);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select finished stove..." />
                  </SelectTrigger>
                  <SelectContent>
                    {finishedGoods.map((fg) => (
                      <SelectItem key={fg.id} value={fg.id}>
                        {fg.linkedModel || fg.sku} — {fg.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Assembly Quantity *</Label>
                <Input
                  type="number"
                  min="1"
                  value={quantityPlanned}
                  onChange={(e) => setQuantityPlanned(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label>Assembly Date *</Label>
                <Input
                  type="date"
                  value={assemblyDate}
                  onChange={(e) => setAssemblyDate(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label>Direct Labour Cost (₹)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={laborCost}
                  onChange={(e) => setLaborCost(e.target.value)}
                />
              </div>
            </div>

            {/* Overhead Allocation */}
            <div className="grid gap-4 rounded-lg border bg-muted/30 p-3 sm:grid-cols-4">
              <div>
                <Label className="text-xs">Overhead Allocation Method</Label>
                <Select
                  value={overheadMethod}
                  onValueChange={(v: "DIRECT" | "UNITS" | "LABOR") =>
                    setOverheadMethod(v)
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DIRECT">Direct Batch Amount</SelectItem>
                    <SelectItem value="UNITS">Allocate Shared Pool by Units</SelectItem>
                    <SelectItem value="LABOR">Allocate Shared Pool by Labour</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {overheadMethod === "DIRECT" ? (
                <div>
                  <Label className="text-xs">Additional Production Cost (₹)</Label>
                  <Input
                    className="mt-1"
                    type="number"
                    min="0"
                    step="0.01"
                    value={overheadCost}
                    onChange={(e) => setOverheadCost(e.target.value)}
                  />
                </div>
              ) : (
                <>
                  <div>
                    <Label className="text-xs">Shared Overhead Pool (₹)</Label>
                    <Input
                      className="mt-1"
                      type="number"
                      min="0"
                      step="0.01"
                      value={sharedOverheadPool}
                      onChange={(e) => setSharedOverheadPool(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">
                      {overheadMethod === "UNITS"
                        ? "Total Units Across Batches"
                        : "Total Labour Across Batches (₹)"}
                    </Label>
                    <Input
                      className="mt-1"
                      type="number"
                      min="1"
                      step="0.01"
                      value={sharedTotalBasis}
                      onChange={(e) => setSharedTotalBasis(e.target.value)}
                    />
                  </div>
                </>
              )}
              <div>
                <Label className="text-xs">Allocated Overhead (This Batch)</Label>
                <div className="mt-2 font-mono text-sm font-semibold">
                  ₹{effectiveOverhead.toFixed(2)}
                </div>
              </div>
            </div>

            {/* BOM Preview & Stock Availability */}
            {selectedProduct && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>
                    BOM Preview (Version {bomPreview[0]?.version ?? "None"})
                  </Label>
                  {hasShortfall ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-destructive">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Insufficient stock for one or more components
                    </span>
                  ) : hasActiveBom ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      All required components available
                    </span>
                  ) : null}
                </div>

                {!hasActiveBom ? (
                  <p className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
                    No active BOM configured for {selectedProduct.name}. Configure it in
                    Inventory → Product BOM first.
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Component</TableHead>
                        <TableHead>Requirement</TableHead>
                        <TableHead className="text-right">Per Unit</TableHead>
                        <TableHead className="text-right">Total Req</TableHead>
                        <TableHead className="text-right">Available</TableHead>
                        <TableHead className="text-right">WAC</TableHead>
                        <TableHead className="text-right">Est. Cost</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bomPreview.map((b) => (
                        <TableRow key={b.id}>
                          <TableCell>
                            <div className="font-medium">{b.componentItem.name}</div>
                            <div className="font-mono text-[11px] text-muted-foreground">
                              {b.componentItem.sku}
                            </div>
                          </TableCell>
                          <TableCell>
                            {b.isOptional ? (
                              <Button
                                type="button"
                                size="sm"
                                variant={b.included ? "default" : "outline"}
                                onClick={() =>
                                  setIncludedOptionalIds((p) =>
                                    p.includes(b.componentItemId)
                                      ? p.filter((x) => x !== b.componentItemId)
                                      : [...p, b.componentItemId]
                                  )
                                }
                              >
                                {b.included ? "Optional (Included)" : "Optional (Skip)"}
                              </Button>
                            ) : (
                              <Badge variant="secondary" className="text-[10px]">
                                Mandatory
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs">
                            {b.perUnit} {b.componentItem.unit}
                          </TableCell>
                          <TableCell className="text-right font-mono font-semibold">
                            {b.totalRequired.toFixed(2)} {b.componentItem.unit}
                          </TableCell>
                          <TableCell
                            className={`text-right font-mono font-semibold ${
                              b.shortfall ? "text-destructive" : "text-emerald-700"
                            }`}
                          >
                            {b.available} {b.componentItem.unit}
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs">
                            ₹{b.avgCost.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            ₹{b.estCost.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            )}

            {/* Estimated Cost Breakdown */}
            {selectedProduct && hasActiveBom && (
              <div className="grid gap-3 rounded-lg border bg-muted/40 p-3 text-sm sm:grid-cols-5">
                <div>
                  <div className="text-xs text-muted-foreground">Component Cost</div>
                  <div className="font-mono font-semibold">
                    ₹{estComponentCost.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Direct Labour</div>
                  <div className="font-mono">₹{numLabor.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Additional Costs</div>
                  <div className="font-mono">₹{effectiveOverhead.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">
                    Total Manufacturing Cost
                  </div>
                  <div className="font-mono font-bold">
                    ₹{estTotalManufacturingCost.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">
                    Cost per Finished Stove
                  </div>
                  <div className="font-mono text-base font-bold text-orange-700">
                    ₹{estUnitCost.toFixed(2)}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Batch notes (optional)"
                className="max-w-md"
              />
              <Button
                type="submit"
                disabled={submitting || !hasActiveBom || hasShortfall}
              >
                {submitting ? "Assembling..." : "Confirm Assembly & Update Stock"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Assembly History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Assembly History</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {loading ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Loading assembly history...
            </p>
          ) : orders.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No assembly orders recorded yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ref #</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>BOM</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Components</TableHead>
                  <TableHead className="text-right">Labour + Addl</TableHead>
                  <TableHead className="text-right">Total Mfg</TableHead>
                  <TableHead className="text-right">Unit Cost</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-16" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono font-medium">
                      {o.orderNumber}
                    </TableCell>
                    <TableCell className="text-xs">{o.assemblyDate}</TableCell>
                    <TableCell>{o.finishedItem.name}</TableCell>
                    <TableCell className="font-mono text-xs">v{o.bomVersion}</TableCell>
                    <TableCell className="text-right font-mono">
                      {o.quantityCompleted}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs">
                      ₹{Math.round(Number(o.totalComponentCost)).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs">
                      ₹
                      {Math.round(
                        Number(o.laborCost) + Number(o.overheadCost)
                      ).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right font-mono font-medium">
                      ₹
                      {Math.round(
                        Number(o.totalManufacturingCost) ||
                          Number(o.totalComponentCost) +
                            Number(o.laborCost) +
                            Number(o.overheadCost)
                      ).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-orange-700">
                      ₹{Number(o.totalUnitCost).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {o.createdBy?.name || o.createdBy?.email || "Admin"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={o.status === "CANCELLED" ? "destructive" : "secondary"}
                        className="text-[10px]"
                      >
                        {o.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {o.status === "COMPLETED" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Reverse assembly"
                          onClick={() => handleReverse(o.id, o.orderNumber)}
                        >
                          <RotateCcw className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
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
