import { logger } from "@/lib/logger";

export type N8nWorkflowEvent =
  | "domestic_enquiry_submitted"
  | "commercial_lead_created"
  | "demo_booking_requested"
  | "quotation_followup_due"
  | "order_confirmed"
  | "order_delivery_updated"
  | "day_end_report";

export interface N8nWebhookPayload {
  event: N8nWorkflowEvent;
  timestamp: string;
  data: Record<string, unknown>;
}

/**
 * Dispatches workflow events to n8n when N8N_WEBHOOK_URL is configured.
 * Safely logs and skips when credentials are not yet set.
 */
export async function triggerN8nWorkflow(
  event: N8nWorkflowEvent,
  data: Record<string, unknown>
): Promise<{ dispatched: boolean; reason?: string }> {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  const webhookSecret = process.env.N8N_WEBHOOK_SECRET;

  if (!webhookUrl) {
    logger.info("n8n workflow skipped (N8N_WEBHOOK_URL not configured)", { event });
    return { dispatched: false, reason: "N8N_WEBHOOK_URL not configured" };
  }

  const payload: N8nWebhookPayload = {
    event,
    timestamp: new Date().toISOString(),
    data,
  };

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(webhookSecret ? { "x-webhook-secret": webhookSecret } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      logger.warn("n8n webhook returned non-OK status", {
        event,
        status: response.status,
      });
      return { dispatched: false, reason: `HTTP ${response.status}` };
    }

    return { dispatched: true };
  } catch (error) {
    logger.error(`n8n webhook dispatch failed for ${event}`, {
      error: error instanceof Error ? error.message : String(error),
    });
    return { dispatched: false, reason: "Network or fetch error" };
  }
}
