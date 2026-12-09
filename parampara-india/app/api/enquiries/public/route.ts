import { NextRequest } from "next/server";
import { z } from "zod";
import { EnquiryType } from "@prisma/client";
import { enquiryService } from "@/services/enquiry.service";
import { prisma } from "@/lib/prisma";
import { SuccessResponse, ErrorResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

const publicEnquirySchema = z.object({
  name: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Valid email is required").optional().or(z.literal("")),
  phone: z.string().trim().min(8, "Valid mobile number is required").optional().or(z.literal("")),
  company: z.string().trim().optional(),
  subject: z.string().trim().optional(),
  message: z.string().trim().min(1, "Message is required"),
  type: z.nativeEnum(EnquiryType).optional(),
  source: z.string().trim().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  website: z.string().optional(), // honeypot spam trap
});

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = publicEnquirySchema.safeParse(json);

    if (!parsed.success) {
      return ErrorResponse({
        message: "Please check all required fields.",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const body = parsed.data;

    // Honeypot check: silently ignore automated bot submissions
    if (body.website && body.website.trim().length > 0) {
      return SuccessResponse({ data: { ok: true }, status: 201 });
    }

    // Prevent accidental duplicate submissions within 5 minutes
    if (body.phone && body.subject) {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      const duplicate = await prisma.enquiry.findFirst({
        where: {
          phone: body.phone,
          subject: body.subject,
          createdAt: { gte: fiveMinutesAgo },
        },
        select: { id: true },
      });
      if (duplicate) {
        return ErrorResponse({
          message:
            "Your application was already submitted recently. Our team will reach out shortly.",
          status: 409,
        });
      }
    }

    const enquiry = await enquiryService.submitPublic({
      name: body.name,
      email: body.email || undefined,
      phone: body.phone || undefined,
      company: body.company || undefined,
      subject: body.subject || undefined,
      message: body.message,
      type: body.type,
      source: body.source || "website",
      metadata: body.metadata,
    });

    return SuccessResponse({ data: enquiry, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
