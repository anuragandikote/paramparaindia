"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const LEAD_STATUSES = [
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

const LEAD_SOURCES = [
  { value: "WEBSITE", label: "Website" },
  { value: "WHATSAPP", label: "WhatsApp" },
  { value: "PHONE", label: "Phone" },
  { value: "WALK_IN", label: "Walk-in Showroom" },
  { value: "COMMERCIAL", label: "Commercial" },
  { value: "DEALER", label: "Dealer" },
  { value: "REFERRAL", label: "Referral" },
  { value: "COLD_CALL", label: "Cold Call" },
  { value: "ADVERTISEMENT", label: "Advertisement" },
  { value: "SOCIAL_MEDIA", label: "Social Media" },
  { value: "OTHER", label: "Other" },
] as const;

const CUSTOMER_TYPES = [
  { value: "DOMESTIC", label: "Domestic" },
  { value: "COMMERCIAL", label: "Commercial" },
  { value: "DEALER", label: "Dealer" },
] as const;

const PRODUCT_MODELS = [
  "W1",
  "W1A",
  "W2",
  "W3",
  "W3A",
  "W4",
  "W6",
  "W8",
  "W14",
  "OTHER",
] as const;

const SALES_CHANNELS = [
  { value: "WHATSAPP", label: "WhatsApp" },
  { value: "PHONE", label: "Phone Call" },
  { value: "SHOWROOM", label: "Bengaluru Showroom" },
  { value: "DIRECT_SALES", label: "Direct Sales Team" },
  { value: "DEALER", label: "Dealer" },
  { value: "OTHER", label: "Other" },
] as const;

const leadSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  value: z.number().nonnegative("Must be 0 or greater").optional(),
  status: z.enum([
    "NEW",
    "CONTACTED",
    "QUALIFIED",
    "DEMO_SCHEDULED",
    "QUOTATION_SENT",
    "PROPOSAL",
    "NEGOTIATION",
    "WON",
    "LOST",
  ]),
  source: z.enum([
    "WEBSITE",
    "WHATSAPP",
    "PHONE",
    "WALK_IN",
    "COMMERCIAL",
    "DEALER",
    "REFERRAL",
    "COLD_CALL",
    "ADVERTISEMENT",
    "SOCIAL_MEDIA",
    "OTHER",
  ]),
  assignedTo: z.string().optional(),
  customerType: z.enum(["DOMESTIC", "COMMERCIAL", "DEALER"]).optional(),
  businessName: z.string().optional(),
  city: z.string().optional(),
  interestedProduct: z.string().optional(),
  followUpNotes: z.string().optional(),
  finalProduct: z.string().optional(),
  quantity: z.number().int().min(1, "Quantity must be at least 1").optional(),
  actualSellingPrice: z.number().nonnegative("Must be 0 or greater").optional(),
  salesChannel: z.string().optional(),
});

type LeadFormData = z.infer<typeof leadSchema>;

interface LeadFormProps {
  id?: string;
  defaultValues?: Partial<LeadFormData>;
}

export function LeadForm({ id, defaultValues }: LeadFormProps) {
  const router = useRouter();
  const isEdit = !!id;

  const form = useForm<LeadFormData>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      title: "",
      description: "",
      value: undefined,
      status: "NEW",
      source: "WEBSITE",
      assignedTo: "",
      customerType: "DOMESTIC",
      businessName: "",
      city: "",
      interestedProduct: "",
      followUpNotes: "",
      finalProduct: "",
      quantity: undefined,
      actualSellingPrice: undefined,
      salesChannel: "",
      ...defaultValues,
    },
  });

  const watchedStatus = form.watch("status");

  async function onSubmit(data: LeadFormData) {
    try {
      const url = isEdit ? `/api/leads/${id}` : "/api/leads";
      const method = isEdit ? "PATCH" : "POST";

      const computedTotal =
        data.status === "WON" &&
        !data.value &&
        data.quantity &&
        data.actualSellingPrice
          ? data.quantity * data.actualSellingPrice
          : data.value;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          value: computedTotal ?? undefined,
          assignedTo: data.assignedTo || undefined,
          businessName: data.businessName || undefined,
          city: data.city || undefined,
          interestedProduct: data.interestedProduct || undefined,
          followUpNotes: data.followUpNotes || undefined,
          finalProduct: data.finalProduct || undefined,
          quantity: data.quantity ?? undefined,
          actualSellingPrice: data.actualSellingPrice ?? undefined,
          salesChannel: data.salesChannel || undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(isEdit ? "Lead updated" : "Lead created");
      router.push(isEdit ? `/admin/leads/${id}` : "/admin/leads");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    }
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>{isEdit ? "Edit Lead" : "New Lead"}</CardTitle>
        <CardDescription>
          {isEdit ? "Update lead details and pipeline status." : "Add a new lead to your pipeline."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Hotel Annapoorna W4 Enquiry" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input placeholder="Brief requirement summary..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {LEAD_STATUSES.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="source"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Source</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {LEAD_SOURCES.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="customerType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Customer Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || "DOMESTIC"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CUSTOMER_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Hotel / Temple / Hostel name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Bengaluru" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="interestedProduct"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interested Product</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || ""}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select model" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PRODUCT_MODELS.map((model) => (
                          <SelectItem key={model} value={model}>
                            {model}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estimated / Total Value (₹)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="50000"
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value !== "" ? Number(e.target.value) : undefined
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="assignedTo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assigned Salesperson</FormLabel>
                    <FormControl>
                      <Input placeholder="Salesperson name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {watchedStatus === "WON" && (
              <div className="space-y-4 rounded-lg border border-emerald-200 bg-emerald-50/40 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Won Sale Details (Offline / Assisted Order)
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="finalProduct"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Final Product Sold</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value || ""}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select final model" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {PRODUCT_MODELS.map((model) => (
                              <SelectItem key={model} value={model}>
                                {model}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="salesChannel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sales Channel</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value || ""}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select channel" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {SALES_CHANNELS.map((ch) => (
                              <SelectItem key={ch.value} value={ch.value}>
                                {ch.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={1}
                            placeholder="1"
                            value={field.value ?? ""}
                            onChange={(e) =>
                              field.onChange(
                                e.target.value !== "" ? Number(e.target.value) : undefined
                              )
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="actualSellingPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Actual Selling Price (₹ per unit)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            placeholder="20000"
                            value={field.value ?? ""}
                            onChange={(e) =>
                              field.onChange(
                                e.target.value !== "" ? Number(e.target.value) : undefined
                              )
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            <FormField
              control={form.control}
              name="followUpNotes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Follow-Up Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Call notes, quotation shared, demo feedback..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {isEdit ? "Save Changes" : "Create Lead"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
