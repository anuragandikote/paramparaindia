"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";

const CATEGORY_OPTIONS = [
  { value: "ALL", label: "All Enquiries" },
  { value: "DEALER", label: "Dealer Enquiries" },
  { value: "COMMERCIAL", label: "Commercial" },
  { value: "GENERAL", label: "General & Product" },
] as const;

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
] as const;

export function EnquiryFilters() {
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
    router.push(qs ? `/admin/enquiries?${qs}` : "/admin/enquiries");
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

      <div className="flex flex-wrap gap-1.5">
        {STATUS_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            type="button"
            size="sm"
            variant={currentStatus === opt.value ? "secondary" : "ghost"}
            onClick={() => updateParam("status", opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
