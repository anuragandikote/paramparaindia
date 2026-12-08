import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";
import { triggerN8nWorkflow } from "@/lib/integrations/n8n";
import { sendWhatsAppTemplateMessage } from "@/lib/integrations/whatsapp";

const commercialEnquirySchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(8, "Phone number is required"),
  businessName: z.string().min(2, "Business name is required"),
  city: z.string().min(2, "City is required"),
  businessCategory: z.string().min(2, "Business category is required"),
  dailyCookingCapacity: z.string().min(1, "Daily cooking capacity is required"),
  monthlyLpgExpenditure: z.string().optional(),
  interestedProduct: z.string().optional(),
  requirements: z.string().optional(),
  intent: z.enum(["consultation", "demo"]).optional().default("consultation"),
  source: z.string().optional(),
  campaign: z.string().optional(),
  landingPage: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = commercialEnquirySchema.safeParse(json);

    if (!parsed.success) {
      return ErrorResponse({
        message: "Please fill in all required commercial enquiry fields.",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const data = parsed.data;
    const messageSummary = [
      `Business: ${data.businessName} (${data.businessCategory})`,
      `City: ${data.city}`,
      `Daily Capacity: ${data.dailyCookingCapacity}`,
      `Monthly LPG Spend: ${data.monthlyLpgExpenditure || "Not specified"}`,
      `Interested Model: ${data.interestedProduct || "Not specified"}`,
      `Intent: ${data.intent}`,
      data.requirements ? `Requirements: ${data.requirements}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    const enquiry = await prisma.enquiry.create({
      data: {
        name: data.name,
        phone: data.phone,
        company: data.businessName,
        subject:
          data.intent === "demo"
            ? `Commercial Demo Request — ${data.businessName}`
            : `Commercial Consultation — ${data.businessName}`,
        message: messageSummary,
        type: "PRODUCT",
        status: "PENDING",
        source: data.source || "website",
        metadata: {
          segment: "commercial",
          leadStatus: "NEW",
          city: data.city,
          businessCategory: data.businessCategory,
          dailyCookingCapacity: data.dailyCookingCapacity,
          monthlyLpgExpenditure: data.monthlyLpgExpenditure || null,
          interestedProduct: data.interestedProduct || null,
          intent: data.intent,
          campaign: data.campaign || "none",
          landingPage: data.landingPage || "/commercial",
        },
      },
    });

    await Promise.allSettled([
      triggerN8nWorkflow(
        data.intent === "demo" ? "demo_booking_requested" : "commercial_lead_created",
        {
          enquiryId: enquiry.id,
          businessName: data.businessName,
          city: data.city,
          businessCategory: data.businessCategory,
          interestedProduct: data.interestedProduct,
          source: data.source || "website",
          campaign: data.campaign || "none",
        }
      ),
      sendWhatsAppTemplateMessage({
        toPhone: data.phone,
        template:
          data.intent === "demo" ? "demo_booking_confirmation" : "domestic_enquiry_ack",
        variables: {
          name: data.name,
          model: data.interestedProduct || "Commercial Wood Gasifier",
        },
      }),
    ]);

    return SuccessResponse({ data: enquiry, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
