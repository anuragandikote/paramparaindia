"use client";

import { useState } from "react";
import { getAttribution, trackDemoBooking, trackEnquirySubmit, trackQuoteRequest } from "@/lib/analytics";
import { getWhatsAppLink } from "@/common/getWhatsappLink";
import { FaWhatsapp } from "react-icons/fa";

const businessCategories = [
  "Hotels",
  "Restaurants",
  "Temples",
  "Hostels",
  "Caterers",
  "Marriage Halls",
  "Institutional Kitchens",
  "Food Manufacturers",
  "Other",
];

const commercialModels = ["W2", "W3", "W3A", "W4", "W8", "W14", "Not sure yet"];

export default function CommercialEnquiryForm({
  defaultModel = "W4",
  defaultCategory = "Hotels",
  defaultIntent = "consultation",
  sourcePage = "/commercial",
}: {
  defaultModel?: string;
  defaultCategory?: string;
  defaultIntent?: "consultation" | "demo";
  sourcePage?: string;
}) {
  const [intent, setIntent] = useState<"consultation" | "demo">(defaultIntent);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    const formData = new FormData(e.currentTarget);
    const attribution = getAttribution();

    const payload = {
      name: String(formData.get("name") || ""),
      phone: String(formData.get("phone") || ""),
      businessName: String(formData.get("businessName") || ""),
      city: String(formData.get("city") || ""),
      businessCategory: String(formData.get("businessCategory") || ""),
      dailyCookingCapacity: String(formData.get("dailyCookingCapacity") || ""),
      monthlyLpgExpenditure: String(formData.get("monthlyLpgExpenditure") || ""),
      interestedProduct: String(formData.get("interestedProduct") || ""),
      requirements: String(formData.get("requirements") || ""),
      intent,
      source: attribution.traffic_source || "website",
      campaign: attribution.campaign || "none",
      landingPage: attribution.landing_page || sourcePage,
    };

    try {
      const res = await fetch("/api/enquiries/commercial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || "Please check all required fields and try again.");
        setStatus("error");
        return;
      }

      trackEnquirySubmit({
        form_name: "commercial_enquiry_form",
        customer_segment: "commercial",
        product_viewed: payload.interestedProduct,
        enquiry_status: "new",
      });

      if (intent === "demo") {
        trackDemoBooking({
          product_viewed: payload.interestedProduct,
          customer_segment: "commercial",
          city: payload.city,
        });
      } else {
        trackQuoteRequest({
          product_viewed: payload.interestedProduct,
          customer_segment: "commercial",
          business_category: payload.businessCategory,
        });
      }

      setStatus("success");
    } catch {
      setErrorMsg("Network error. Please try again or contact us on WhatsApp.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <h3 className="text-xl font-bold text-stone-900">
          {intent === "demo"
            ? "Demonstration Request Received"
            : "Commercial Consultation Request Received"}
        </h3>
        <p className="mt-2 text-sm text-stone-700">
          Thank you. Our Bengaluru commercial sales team will contact you shortly to
          discuss your kitchen requirements and share a tailored recommendation.
        </p>
        <a
          href={getWhatsAppLink({ page: "contact" })}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D]"
        >
          <FaWhatsapp className="h-4 w-4" />
          Connect Immediately on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-stone-800">Name *</label>
          <input
            name="name"
            required
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-800">Phone Number *</label>
          <input
            name="phone"
            type="tel"
            required
            placeholder="+91 98XXXXXXXX"
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-stone-800">Business Name *</label>
          <input
            name="businessName"
            required
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-800">City *</label>
          <input
            name="city"
            required
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-stone-800">Business Category *</label>
          <select
            name="businessCategory"
            defaultValue={defaultCategory}
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
          >
            {businessCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-800">Interested Product</label>
          <select
            name="interestedProduct"
            defaultValue={defaultModel}
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
          >
            {commercialModels.map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-stone-800">
            Daily Cooking Capacity (meals/persons) *
          </label>
          <input
            name="dailyCookingCapacity"
            required
            placeholder="e.g. 250 meals/day"
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-800">
            Existing Monthly LPG Spend (₹)
          </label>
          <input
            name="monthlyLpgExpenditure"
            placeholder="e.g. 45000"
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-800">
          Additional Requirements
        </label>
        <textarea
          name="requirements"
          rows={3}
          placeholder="Tell us about your vessel sizes, kitchen space, or preferred demo date..."
          className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
        />
      </div>

      {status === "error" && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{errorMsg}</p>
      )}

      <div className="grid gap-3 pt-1 sm:grid-cols-2">
        <button
          type="submit"
          disabled={status === "submitting"}
          onClick={() => setIntent("consultation")}
          className="rounded-lg bg-orange-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-800 disabled:opacity-50"
        >
          {status === "submitting" && intent === "consultation"
            ? "Submitting..."
            : "Request a Free Commercial Consultation"}
        </button>
        <button
          type="submit"
          disabled={status === "submitting"}
          onClick={() => setIntent("demo")}
          className="rounded-lg border border-stone-900 bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-stone-800 disabled:opacity-50"
        >
          {status === "submitting" && intent === "demo"
            ? "Submitting..."
            : "Book a Live Product Demonstration"}
        </button>
      </div>
    </form>
  );
}
