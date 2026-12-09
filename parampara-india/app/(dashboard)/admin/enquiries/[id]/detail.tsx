"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/common/page-header";
import { EntityActions } from "@/components/common/entity-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Mail, Phone, Building2, Calendar, Globe, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  IN_PROGRESS: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  RESOLVED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  CLOSED: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
};

interface EnquiryDetailProps {
  enquiry: any;
}

export function EnquiryStatusSelect({ enquiry }: EnquiryDetailProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleStatusChange(status: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/enquiries/${enquiry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Status updated");
      router.refresh();
    } catch {
      toast.error("Failed to update status");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Select value={enquiry.status} onValueChange={handleStatusChange} disabled={loading}>
      <SelectTrigger className="w-[180px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="PENDING">Pending</SelectItem>
        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
        <SelectItem value="RESOLVED">Resolved</SelectItem>
        <SelectItem value="CLOSED">Closed</SelectItem>
      </SelectContent>
    </Select>
  );
}

export function EnquiryDetailContent({ enquiry }: EnquiryDetailProps) {
  const router = useRouter();
  const [convertedLeadId, setConvertedLeadId] = useState<string | null>(
    enquiry.lead?.id || null
  );
  const isDealer =
    enquiry.metadata?.segment === "dealer" || enquiry.type === "PARTNERSHIP";
  const [source, setSource] = useState(isDealer ? "DEALER" : "WEBSITE");
  const [customerType, setCustomerType] = useState(
    isDealer
      ? "DEALER"
      : enquiry.metadata?.segment === "domestic"
        ? "DOMESTIC"
        : "COMMERCIAL"
  );
  const [initialStatus, setInitialStatus] = useState("NEW");
  const [converting, setConverting] = useState(false);

  async function handleConvertToLead() {
    setConverting(true);
    try {
      const res = await fetch(`/api/enquiries/${enquiry.id}/convert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source,
          customerType,
          status: initialStatus,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Failed to convert enquiry");
        if (json.errors?.leadId?.[0]) {
          setConvertedLeadId(json.errors.leadId[0]);
        }
        return;
      }

      setConvertedLeadId(json.data.id);
      toast.success("Enquiry converted to lead");
      router.refresh();
    } catch {
      toast.error("Network error while converting enquiry");
    } finally {
      setConverting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title={`Enquiry from ${enquiry.name}`}
          description={enquiry.subject || undefined}
        />
        <div className="flex items-center gap-3">
          <EnquiryStatusSelect enquiry={enquiry} />
          <EntityActions
            editHref={`/admin/enquiries/${enquiry.id}/edit`}
            deleteEndpoint={`/api/enquiries/${enquiry.id}`}
            entityName="Enquiry"
          />
        </div>
      </div>

      {/* Convert to Lead Panel */}
      {convertedLeadId ? (
        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-2.5 text-sm font-medium text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <span>This enquiry has been converted to a Lead.</span>
            </div>
            <Button asChild size="sm">
              <Link href={`/admin/leads/${convertedLeadId}`} className="inline-flex items-center gap-1.5">
                View Lead
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Convert to Lead</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-4 sm:items-end">
            <div className="space-y-1.5">
              <Label>Lead Source</Label>
              <Select value={source} onValueChange={setSource}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WEBSITE">Website</SelectItem>
                  <SelectItem value="WHATSAPP">WhatsApp</SelectItem>
                  <SelectItem value="PHONE">Phone</SelectItem>
                  <SelectItem value="WALK_IN">Walk-in Showroom</SelectItem>
                  <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                  <SelectItem value="DEALER">Dealer</SelectItem>
                  <SelectItem value="REFERRAL">Referral</SelectItem>
                  <SelectItem value="COLD_CALL">Cold Call</SelectItem>
                  <SelectItem value="ADVERTISEMENT">Advertisement</SelectItem>
                  <SelectItem value="SOCIAL_MEDIA">Social Media</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Customer Type</Label>
              <Select value={customerType} onValueChange={setCustomerType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DOMESTIC">Domestic</SelectItem>
                  <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                  <SelectItem value="DEALER">Dealer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Initial Status</Label>
              <Select value={initialStatus} onValueChange={setInitialStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NEW">New</SelectItem>
                  <SelectItem value="CONTACTED">Contacted</SelectItem>
                  <SelectItem value="QUALIFIED">Qualified</SelectItem>
                  <SelectItem value="DEMO_SCHEDULED">Demo Scheduled</SelectItem>
                  <SelectItem value="QUOTATION_SENT">Quotation Sent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="button"
              onClick={handleConvertToLead}
              disabled={converting}
              className="bg-orange-700 text-white hover:bg-orange-800"
            >
              {converting ? "Converting..." : "Convert to Lead"}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contact Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Badge className={statusColors[enquiry.status] || ""}>{enquiry.status}</Badge>
              <Badge variant="outline">{enquiry.type}</Badge>
            </div>
            {enquiry.email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                {enquiry.email}
              </div>
            )}
            {enquiry.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                {enquiry.phone}
              </div>
            )}
            {enquiry.company && (
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                {enquiry.company}
              </div>
            )}
            {enquiry.source && (
              <div className="flex items-center gap-2 text-sm">
                <Globe className="h-4 w-4 text-muted-foreground" />
                {enquiry.source}
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              {new Date(enquiry.createdAt).toLocaleString("en-IN")}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Enquiry Details &amp; Message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {enquiry.metadata &&
              typeof enquiry.metadata === "object" &&
              !Array.isArray(enquiry.metadata) && (
                <div className="grid grid-cols-2 gap-2.5 rounded-lg bg-muted/40 p-3 text-xs">
                  {Object.entries(enquiry.metadata as Record<string, unknown>)
                    .filter(([, val]) => val !== null && val !== undefined && val !== "")
                    .map(([key, val]) => (
                      <div key={key}>
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {key.replace(/([A-Z])/g, " $1").trim()}
                        </span>
                        <span className="font-medium text-foreground">
                          {String(val)}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            <p className="whitespace-pre-wrap text-sm leading-relaxed">
              {enquiry.message}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
