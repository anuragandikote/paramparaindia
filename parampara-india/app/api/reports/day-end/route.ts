import { NextRequest } from "next/server";
import { z } from "zod";
import { requireCrmSession } from "@/lib/auth";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";
import { sendDayEndReportEmails } from "@/lib/reports/day-end";

const sendSchema = z.object({
  recipients: z.array(z.string().trim().email("Invalid email address")).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

function parseDefaultRecipients(): string[] {
  const raw =
    process.env.DAY_END_REPORT_EMAILS || process.env.CRM_ALLOWED_EMAILS || "";
  return raw
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
}

function isAuthorizedCron(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${secret}`;
}

export async function GET(request: NextRequest) {
  try {
    const cronOk = isAuthorizedCron(request);
    if (!cronOk) {
      const session = await requireCrmSession();
      if (!session) {
        return ErrorResponse({ message: "Unauthorized", status: 401 });
      }
    }

    const recipients = parseDefaultRecipients();
    if (recipients.length === 0) {
      return ErrorResponse({
        message:
          "No recipient emails configured. Set DAY_END_REPORT_EMAILS or CRM_ALLOWED_EMAILS.",
        status: 400,
      });
    }

    const result = await sendDayEndReportEmails({ recipients });
    return SuccessResponse({ data: result });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const cronOk = isAuthorizedCron(request);
    if (!cronOk) {
      const session = await requireCrmSession();
      if (!session) {
        return ErrorResponse({ message: "Unauthorized", status: 401 });
      }
    }

    const json = await request.json().catch(() => ({}));
    const parsed = sendSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid day-end report request",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const recipients =
      parsed.data.recipients && parsed.data.recipients.length > 0
        ? parsed.data.recipients
        : parseDefaultRecipients();

    if (recipients.length === 0) {
      return ErrorResponse({
        message: "Please provide at least one valid recipient email address.",
        status: 400,
      });
    }

    const result = await sendDayEndReportEmails({
      recipients,
      dateStr: parsed.data.date,
    });

    if (!result.emailSent) {
      return ErrorResponse({
        message:
          "No email provider configured. Set SMTP_USER & SMTP_PASS (Gmail/SMTP) or RESEND_API_KEY in environment variables.",
        status: 503,
      });
    }

    return SuccessResponse({ data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
