import { Suspense } from "react";
import Link from "next/link";
import { LeadStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { leadService } from "@/services/lead.service";
import { PageHeader } from "@/components/common/page-header";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import { LeadFilters } from "@/components/leads/lead-filters";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  IndianRupee,
  Building2,
  MapPin,
  User,
  Phone,
  Clock,
  ArrowUpRight,
} from "lucide-react";

const statusColors: Record<string, string> = {
  NEW: "border-blue-200 bg-blue-50 text-blue-800",
  CONTACTED: "border-amber-200 bg-amber-50 text-amber-800",
  QUALIFIED: "border-purple-200 bg-purple-50 text-purple-800",
  DEMO_SCHEDULED: "border-cyan-200 bg-cyan-50 text-cyan-800",
  QUOTATION_SENT: "border-sky-200 bg-sky-50 text-sky-800",
  PROPOSAL: "border-indigo-200 bg-indigo-50 text-indigo-800",
  NEGOTIATION: "border-orange-200 bg-orange-50 text-orange-800",
  WON: "border-emerald-200 bg-emerald-50 text-emerald-800",
  LOST: "border-red-200 bg-red-50 text-red-800",
};

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "LD"
  );
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    status?: LeadStatus;
    category?: "ALL" | "DEALER" | "COMMERCIAL" | "DOMESTIC";
  }>;
}) {
  const session = await auth();
  const params = await searchParams;
  const page = parseInt(params.page || "1");
  const search = params.search || undefined;
  const status = params.status || undefined;
  const category = params.category || "ALL";

  const result = await leadService.list({
    page,
    limit: 20,
    search,
    userId: (session!.user as { id: string }).id,
    status,
    category,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leads"
        description={`${result.total} matching leads`}
        actions={
          <Button asChild>
            <Link href="/admin/leads/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Lead
            </Link>
          </Button>
        }
      />

      <div className="space-y-3">
        <Suspense>
          <SearchBar placeholder="Search by title, business, city, or contact..." />
        </Suspense>
        <Suspense>
          <LeadFilters />
        </Suspense>
      </div>

      {result.data.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground">
              {search ? "No leads match your search." : "No leads yet."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {result.data.map((lead) => {
            const isDealer =
              lead.customerType === "DEALER" || lead.source === "DEALER";
            const contactName = lead.contact
              ? `${lead.contact.firstName} ${lead.contact.lastName || ""}`.trim()
              : null;

            return (
              <Link
                key={lead.id}
                href={`/admin/leads/${lead.id}`}
                className="group block"
              >
                <Card className="h-full border-border/80 transition-all duration-150 hover:border-orange-300 hover:shadow-md">
                  <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
                    <div className="space-y-3">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              isDealer
                                ? "bg-orange-100 text-orange-800"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {getInitials(lead.businessName || contactName || lead.title)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className="truncate font-semibold text-foreground group-hover:text-orange-700">
                                {lead.title}
                              </h3>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                            </div>
                            {lead.businessName && (
                              <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-muted-foreground">
                                <Building2 className="h-3 w-3 shrink-0" />
                                <span className="truncate">{lead.businessName}</span>
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                          {lead.customerType && (
                            <Badge
                              variant="outline"
                              className={
                                isDealer
                                  ? "border-orange-200 bg-orange-50 text-orange-800 text-[10px]"
                                  : "text-[10px]"
                              }
                            >
                              {lead.customerType}
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${statusColors[lead.status] || ""}`}
                          >
                            {lead.status.replace(/_/g, " ")}
                          </Badge>
                        </div>
                      </div>

                      {lead.description && (
                        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {lead.description}
                        </p>
                      )}

                      {/* Highlights */}
                      <div className="flex flex-wrap gap-1.5">
                        {lead.city && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            {lead.city}
                          </span>
                        )}
                        {(lead.finalProduct || lead.interestedProduct) && (
                          <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                            {lead.finalProduct || lead.interestedProduct}
                          </span>
                        )}
                        <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                          {lead.source.replace(/_/g, " ")}
                        </span>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                      <div className="flex flex-wrap items-center gap-3 min-w-0">
                        {contactName && (
                          <span className="inline-flex items-center gap-1 truncate max-w-[160px]">
                            <User className="h-3 w-3 shrink-0" />
                            <span className="truncate">{contactName}</span>
                          </span>
                        )}
                        {lead.contact?.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {lead.contact.phone}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {lead.value != null && lead.value > 0 && (
                          <span className="inline-flex items-center font-mono font-semibold text-foreground">
                            <IndianRupee className="h-3 w-3" />
                            {lead.value.toLocaleString("en-IN")}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(lead.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      <Suspense>
        <Pagination currentPage={page} totalPages={result.totalPages} />
      </Suspense>
    </div>
  );
}
