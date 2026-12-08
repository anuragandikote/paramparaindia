import { NextRequest } from "next/server";
import { z } from "zod";
import { LeadSource, LeadStatus } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

const convertSchema = z.object({
  source: z
    .enum([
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
    ])
    .default("WEBSITE"),
  customerType: z.enum(["DOMESTIC", "COMMERCIAL", "DEALER"]).default("COMMERCIAL"),
  status: z
    .enum([
      "NEW",
      "CONTACTED",
      "QUALIFIED",
      "DEMO_SCHEDULED",
      "QUOTATION_SENT",
      "PROPOSAL",
      "NEGOTIATION",
    ])
    .default("NEW"),
});

function splitName(fullName: string): { firstName: string; lastName: string | null } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "Customer", lastName: null };
  if (parts.length === 1) return { firstName: parts[0], lastName: null };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { id } = await params;
    const rawBody = await request.json().catch(() => ({}));
    const parsed = convertSchema.safeParse(rawBody);

    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid conversion parameters",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const { source, customerType, status } = parsed.data;

    const outcome = await prisma.$transaction(async (tx) => {
      const enquiry = await tx.enquiry.findUnique({
        where: { id },
        include: { lead: true, contact: true },
      });

      if (!enquiry) {
        return { kind: "not_found" as const };
      }

      if (enquiry.lead) {
        return { kind: "already_converted" as const, leadId: enquiry.lead.id };
      }

      const meta =
        enquiry.metadata && typeof enquiry.metadata === "object" && !Array.isArray(enquiry.metadata)
          ? (enquiry.metadata as Record<string, unknown>)
          : {};

      const city = typeof meta.city === "string" ? meta.city : undefined;
      const interestedProduct =
        typeof meta.interestedProduct === "string" ? meta.interestedProduct : undefined;
      const productCategory =
        typeof meta.businessCategory === "string"
          ? meta.businessCategory
          : typeof meta.segment === "string"
            ? meta.segment
            : undefined;

      // Reuse existing Contact if linked or matched by phone/email
      let contactId = enquiry.contactId;

      if (!contactId && (enquiry.phone || enquiry.email)) {
        const orClauses = [
          ...(enquiry.phone ? [{ phone: enquiry.phone }] : []),
          ...(enquiry.email ? [{ email: enquiry.email }] : []),
        ];
        const existingContact = await tx.contact.findFirst({
          where: { OR: orClauses },
          select: { id: true },
        });
        if (existingContact) {
          contactId = existingContact.id;
        }
      }

      if (!contactId) {
        const { firstName, lastName } = splitName(enquiry.name);
        const createdContact = await tx.contact.create({
          data: {
            userId: session.user.id,
            firstName,
            lastName,
            email: enquiry.email || null,
            phone: enquiry.phone || null,
            company: enquiry.company || null,
            address: city || null,
          },
          select: { id: true },
        });
        contactId = createdContact.id;
      }

      const title =
        enquiry.subject ||
        [enquiry.company || enquiry.name, interestedProduct]
          .filter(Boolean)
          .join(" — ");

      const lead = await tx.lead.create({
        data: {
          userId: session.user.id,
          contactId,
          enquiryId: enquiry.id,
          title,
          description: enquiry.message,
          status: status as LeadStatus,
          source: source as LeadSource,
          customerType,
          businessName: enquiry.company || null,
          city: city || null,
          interestedProduct: interestedProduct || null,
          productCategory: productCategory || null,
          utmCampaign: typeof meta.campaign === "string" ? meta.campaign : null,
          landingPage: typeof meta.landingPage === "string" ? meta.landingPage : null,
        },
        include: { contact: true, enquiry: true },
      });

      await tx.enquiry.update({
        where: { id: enquiry.id },
        data: {
          contactId,
          ...(enquiry.status === "PENDING" ? { status: "IN_PROGRESS" } : {}),
        },
      });

      return { kind: "created" as const, lead };
    });

    if (outcome.kind === "not_found") {
      return ErrorResponse({ message: "Enquiry not found", status: 404 });
    }

    if (outcome.kind === "already_converted") {
      return ErrorResponse({
        message: "This enquiry has already been converted to a lead.",
        status: 409,
        errors: { leadId: [outcome.leadId] },
      });
    }

    return SuccessResponse({ data: outcome.lead, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
