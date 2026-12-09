import { Suspense } from "react";
import Link from "next/link";
import { EnquiryStatus } from "@prisma/client";
import { enquiryService } from "@/services/enquiry.service";
import { PageHeader } from "@/components/common/page-header";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import { EnquiryFilters } from "@/components/enquiries/enquiry-filters";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Mail,
  Phone,
  Clock,
  Building2,
  MapPin,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";

const statusColors: Record<string, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  IN_PROGRESS: "border-blue-200 bg-blue-50 text-blue-800",
  RESOLVED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  CLOSED: "border-stone-200 bg-stone-100 text-stone-700",
};

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "EN"
  );
}

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    category?: "ALL" | "DEALER" | "COMMERCIAL" | "GENERAL";
    status?: EnquiryStatus;
  }>;
}) {
  const params = await searchParams;
  const page = parseInt(params.page || "1");
  const search = params.search || undefined;
  const category = params.category || "ALL";
  const status = params.status || undefined;

  const result = await enquiryService.list({
    page,
    limit: 20,
    search,
    category,
    status,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enquiries"
        description={`${result.total} matching enquiries`}
      />

      <div className="space-y-3">
        <Suspense>
          <SearchBar placeholder="Search by name, company, phone, email, or subject..." />
        </Suspense>
        <Suspense>
          <EnquiryFilters />
        </Suspense>
      </div>

      {result.data.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground">
              {search ? "No enquiries match your search." : "No enquiries yet."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {result.data.map((enquiry) => {
            const meta =
              enquiry.metadata &&
              typeof enquiry.metadata === "object" &&
              !Array.isArray(enquiry.metadata)
                ? (enquiry.metadata as Record<string, unknown>)
                : {};

            const isDealer =
              meta.segment === "dealer" || enquiry.type === "PARTNERSHIP";
            const isCommercial = meta.segment === "commercial";
            const city = typeof meta.city === "string" ? meta.city : null;
            const state = typeof meta.state === "string" ? meta.state : null;
            const location = [city, state].filter(Boolean).join(", ");
            const categoryLabel = isDealer
              ? "Dealer Enquiry"
              : isCommercial
                ? "Commercial"
                : enquiry.type;
            const interested =
              typeof meta.interestedCategory === "string"
                ? meta.interestedCategory
                : typeof meta.interestedProduct === "string"
                  ? meta.interestedProduct
                  : null;

            return (
              <Link
                key={enquiry.id}
                href={`/admin/enquiries/${enquiry.id}`}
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
                            {getInitials(enquiry.name)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className="truncate font-semibold text-foreground group-hover:text-orange-700">
                                {enquiry.name}
                              </h3>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                            </div>
                            {enquiry.company && (
                              <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-muted-foreground">
                                <Building2 className="h-3 w-3 shrink-0" />
                                <span className="truncate">{enquiry.company}</span>
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                          <Badge
                            variant="outline"
                            className={
                              isDealer
                                ? "border-orange-200 bg-orange-50 text-orange-800 text-[10px]"
                                : "text-[10px]"
                            }
                          >
                            {categoryLabel}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${statusColors[enquiry.status] || ""}`}
                          >
                            {enquiry.status.replace("_", " ")}
                          </Badge>
                        </div>
                      </div>

                      {/* Subject & Message */}
                      <div>
                        {enquiry.subject && (
                          <p className="line-clamp-1 text-sm font-medium text-foreground">
                            {enquiry.subject}
                          </p>
                        )}
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {enquiry.message}
                        </p>
                      </div>

                      {/* Structured Highlights */}
                      {(location || interested || enquiry.lead) && (
                        <div className="flex flex-wrap gap-1.5">
                          {location && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">
                              <MapPin className="h-3 w-3 text-muted-foreground" />
                              {location}
                            </span>
                          )}
                          {interested && (
                            <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                              {interested}
                            </span>
                          )}
                          {enquiry.lead && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              Lead Created
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                      <div className="flex flex-wrap items-center gap-3 min-w-0">
                        {enquiry.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {enquiry.phone}
                          </span>
                        )}
                        {enquiry.email && (
                          <span className="inline-flex items-center gap-1 truncate max-w-[180px]">
                            <Mail className="h-3 w-3 shrink-0" />
                            <span className="truncate">{enquiry.email}</span>
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <Clock className="h-3 w-3" />
                        {new Date(enquiry.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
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
