"use client";

export type CustomerSegment = "domestic" | "semi-commercial" | "commercial" | "general";

export type AttributionContext = {
  traffic_source?: string;
  campaign?: string;
  landing_page?: string;
  customer_segment?: CustomerSegment;
};

const UTM_STORAGE_KEY = "parampara_attribution_v1";
const CONSENT_STORAGE_KEY = "parampara_analytics_consent";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
    fbq?: (...args: unknown[]) => void;
  }
}

export function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  const stored = window.localStorage.getItem(CONSENT_STORAGE_KEY);
  // Default to granted unless user explicitly declined, matching standard Indian B2B/D2C analytics with opt-out.
  return stored !== "denied";
}

export function setAnalyticsConsent(status: "granted" | "denied") {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CONSENT_STORAGE_KEY, status);
  if (window.gtag) {
    window.gtag("consent", "update", {
      analytics_storage: status,
      ad_storage: status,
    });
  }
}

export function captureAttribution(): AttributionContext {
  if (typeof window === "undefined") return {};
  try {
    const params = new URLSearchParams(window.location.search);
    const source = params.get("utm_source") || params.get("gclid") ? "paid" : undefined;
    const utmSource = params.get("utm_source");
    const utmCampaign = params.get("utm_campaign");

    const existingRaw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    const existing: AttributionContext = existingRaw ? JSON.parse(existingRaw) : {};

    const merged: AttributionContext = {
      traffic_source: utmSource || existing.traffic_source || (document.referrer ? "referral" : source || "direct"),
      campaign: utmCampaign || existing.campaign || "none",
      landing_page: existing.landing_page || window.location.pathname,
    };

    window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return {};
  }
}

export function getAttribution(): AttributionContext {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AttributionContext) : captureAttribution();
  } catch {
    return {};
  }
}

function emitEvent(eventName: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return;

  const attribution = getAttribution();
  const payload = {
    ...attribution,
    ...params,
  };

  if (window.gtag) {
    window.gtag("event", eventName, payload);
  }

  if (window.dataLayer) {
    window.dataLayer.push({
      event: eventName,
      ...payload,
    });
  }
}

export function trackPageView(path: string, title?: string) {
  emitEvent("page_view", {
    page_path: path,
    page_title: title || (typeof document !== "undefined" ? document.title : ""),
  });
}

export function trackViewItem(
  product: { id: string; name: string; price?: number; segment?: string; category?: string[] },
  listName = "Product Catalog"
) {
  emitEvent("view_item", {
    currency: "INR",
    value: product.price ?? 0,
    product_viewed: product.id,
    customer_segment: (product.segment as CustomerSegment) || (product.category?.[0] as CustomerSegment) || "general",
    item_list_name: listName,
    items: [
      {
        item_id: product.id,
        item_name: product.name,
        item_category: product.segment || product.category?.[0] || "Stove",
        price: product.price ?? 0,
        quantity: 1,
      },
    ],
  });
}

export function trackWhatsappClick(
  context: { location: string; product_id?: string; customer_segment?: CustomerSegment }
) {
  emitEvent("whatsapp_click", {
    click_location: context.location,
    product_viewed: context.product_id,
    customer_segment: context.customer_segment || "general",
  });
  if (window.fbq && hasAnalyticsConsent()) {
    window.fbq("track", "Contact", { method: "whatsapp" });
  }
}

export function trackPhoneClick(location: string) {
  emitEvent("phone_click", {
    click_location: location,
  });
}

export function trackEnquirySubmit(params: {
  customer_segment: CustomerSegment;
  enquiry_status?: string;
  product_viewed?: string;
  form_name: string;
}) {
  emitEvent("enquiry_submit", {
    form_name: params.form_name,
    customer_segment: params.customer_segment,
    enquiry_status: params.enquiry_status || "new",
    product_viewed: params.product_viewed,
  });
  if (window.fbq && hasAnalyticsConsent()) {
    window.fbq("track", "Lead", { content_name: params.form_name });
  }
}

export function trackQuoteRequest(params: {
  product_viewed?: string;
  customer_segment?: CustomerSegment;
  business_category?: string;
}) {
  emitEvent("quote_request", {
    product_viewed: params.product_viewed,
    customer_segment: params.customer_segment || "commercial",
    business_category: params.business_category,
    enquiry_status: "new",
  });
}

export function trackDemoBooking(params: {
  product_viewed?: string;
  customer_segment?: CustomerSegment;
  city?: string;
}) {
  emitEvent("demo_booking", {
    product_viewed: params.product_viewed,
    customer_segment: params.customer_segment || "commercial",
    city: params.city,
    enquiry_status: "demo_requested",
  });
}

export function trackCalculatorComplete(params: {
  monthly_lpg_spend: number;
  estimated_monthly_savings: number;
  estimated_payback_months: number | null;
  customer_segment?: CustomerSegment;
}) {
  emitEvent("calculator_complete", {
    monthly_lpg_spend: params.monthly_lpg_spend,
    estimated_monthly_savings: params.estimated_monthly_savings,
    estimated_payback_months: params.estimated_payback_months,
    customer_segment: params.customer_segment || "general",
  });
}
