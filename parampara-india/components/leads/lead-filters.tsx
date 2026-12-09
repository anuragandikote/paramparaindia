"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CATEGORY_OPTIONS = [
  { value: "ALL", label: "All Leads" },
  { value: "DEALER", label: "Dealer" },
  { value: "COMMERCIAL", label: "Commercial" },
  { value: "DOMESTIC", label: "Domestic" },
] as const;

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Stages" },
  { value: "NEW", label: "New" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "QUALIFIED", label: "Qualified" },
  { value: "DEMO_SCHEDULED", label: "Demo Scheduled" },
  { value: "QUOTATION_SENT", label: "Quotation Sent" },
  { value: "PROPOSAL", label: "Proposal" },
  { value: "NEGOTIATION", label: "Negotiation" },
  { value: "WON", label: "Won" },
  { value: "LOST", label: "Lost" },
] as const;

export function LeadFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "ALL";
  const currentStatus = searchParams.get("status") || "ALL";

  const updateParam = (key: "category" | "status", value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "ALL") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/admin/leads?${qs}` : "/admin/leads");
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap gap-1.5">
        {CATEGORY_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            type="button"
            size="sm"
            variant={currentCategory === opt.value ? "default" : "outline"}
            onClick={() => updateParam("category", opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>

      <Select
        value={currentStatus}
        onValueChange={(val) => updateParam("status", val)}
      >
        <SelectTrigger className="w-44">
          <SelectValue placeholder="All Stages" />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
