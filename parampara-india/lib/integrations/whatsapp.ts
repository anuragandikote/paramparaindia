import { logger } from "@/lib/logger";

export type WhatsAppTemplateName =
  | "domestic_enquiry_ack"
  | "product_info_share"
  | "sales_team_lead_alert"
  | "demo_booking_confirmation"
  | "quotation_followup"
  | "order_confirmation"
  | "delivery_update";

export interface WhatsAppMessageRequest {
  toPhone: string;
  template: WhatsAppTemplateName;
  variables: Record<string, string>;
}

/**
 * WhatsApp Cloud API integration stub.
 * Never sends live WhatsApp messages until WHATSAPP_CLOUD_API_TOKEN
 * and WHATSAPP_PHONE_NUMBER_ID are configured and templates are approved.
 */
export async function sendWhatsAppTemplateMessage(
  req: WhatsAppMessageRequest
): Promise<{ sent: boolean; reason?: string }> {
  const token = process.env.WHATSAPP_CLOUD_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    logger.info("WhatsApp Cloud API skipped (credentials not configured)", {
      template: req.template,
    });
    return {
      sent: false,
      reason: "WhatsApp Cloud API credentials not configured",
    };
  }

  // Future live call: POST https://graph.facebook.com/v20.0/${phoneNumberId}/messages
  logger.info("WhatsApp Cloud API ready for template dispatch", {
    template: req.template,
    phoneNumberId,
  });

  return {
    sent: false,
    reason: "Template approval & live dispatch gate enabled",
  };
}
