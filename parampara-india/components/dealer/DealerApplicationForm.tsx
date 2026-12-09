"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { getWhatsAppLink } from "@/common/getWhatsappLink";

const BUSINESS_TYPES = [
  "Commercial Kitchen Equipment Dealer",
  "Hotel Equipment Supplier",
  "Industrial Cooking Equipment Distributor",
  "Hospitality Equipment Wholesaler",
  "Entrepreneur with Local Network",
  "Other",
] as const;

const DEALERSHIP_CATEGORIES = [
  "Domestic & Semi-Commercial (W1, W1A, W2, W3)",
  "Commercial & Institutional (W4, W8)",
  "Full Product Range (Domestic & Commercial)",
] as const;

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Delhi NCR",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Other State / UT",
] as const;

export default function DealerApplicationForm() {
  const [form, setForm] = useState({
    fullName: "",
    mobile: "",
    email: "",
    businessName: "",
    businessType: "",
    city: "",
    state: "Karnataka",
    yearsExperience: "",
    interestedCategory: "",
    message: "",
    website: "", // honeypot
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || submittedId) return;

    setError(null);

    if (
      !form.fullName.trim() ||
      !form.mobile.trim() ||
      !form.email.trim() ||
      !form.businessName.trim() ||
      !form.businessType ||
      !form.city.trim() ||
      !form.state ||
      !form.yearsExperience.trim() ||
      !form.interestedCategory
    ) {
      setError("Please fill in all required fields before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const summaryLines = [
        `Dealer Enquiry — ${form.businessName.trim()}`,
        `Business Type: ${form.businessType}`,
        `Location: ${form.city.trim()}, ${form.state}`,
        `Experience: ${form.yearsExperience.trim()} years`,
        `Interested Category: ${form.interestedCategory}`,
        form.message.trim() ? `Notes: ${form.message.trim()}` : null,
      ]
        .filter(Boolean)
        .join(" | ");

      const res = await fetch("/api/enquiries/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.fullName.trim(),
          phone: form.mobile.trim(),
          email: form.email.trim(),
          company: form.businessName.trim(),
          subject: `Dealer Enquiry — ${form.businessName.trim()} (${form.city.trim()}, ${form.state})`,
          message: summaryLines,
          type: "PARTNERSHIP",
          source: "dealer_application",
          website: form.website,
          metadata: {
            enquiryCategory: "Dealer Enquiry",
            segment: "dealer",
            businessName: form.businessName.trim(),
            businessType: form.businessType,
            businessCategory: form.businessType,
            city: form.city.trim(),
            state: form.state,
            yearsExperience: form.yearsExperience.trim(),
            interestedCategory: form.interestedCategory,
            landingPage: "/become-a-dealer",
          },
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(
          json.error?.message ||
            "Could not submit your application. Please try again or contact us on WhatsApp."
        );
        return;
      }

      setSubmittedId(json.data?.id || "SUBMITTED");
    } catch {
      setError("Network error while submitting your application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    const waHref = getWhatsAppLink({
      message: `Hello Parampara India, I just submitted a dealer application for ${form.businessName} (${form.city}, ${form.state}). Reference: ${submittedId}`,
    });

    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center md:p-8">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
        <h3 className="mt-3 text-xl font-bold text-stone-900">
          Dealer Application Received
        </h3>
        <p className="mt-2 text-sm text-stone-700">
          Thank you, <span className="font-semibold">{form.fullName}</span>. Your
          dealership enquiry for{" "}
          <span className="font-semibold">
            {form.city}, {form.state}
          </span>{" "}
          has been logged with our team.
        </p>
        <p className="mt-1 font-mono text-xs text-stone-500">
          Reference ID: {submittedId}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
          >
            <FaWhatsapp className="h-4 w-4" />
            Connect on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmittedId(null);
              setForm({
                fullName: "",
                mobile: "",
                email: "",
                businessName: "",
                businessType: "",
                city: "",
                state: "Karnataka",
                yearsExperience: "",
                interestedCategory: "",
                message: "",
                website: "",
              });
            }}
            className="rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-50"
          >
            Submit Another Application
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot field for spam protection */}
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dealer-name"
            className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
          >
            Full Name *
          </label>
          <input
            id="dealer-name"
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            placeholder="Your full name"
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="dealer-mobile"
            className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
          >
            Mobile Number *
          </label>
          <input
            id="dealer-mobile"
            type="tel"
            required
            minLength={8}
            value={form.mobile}
            onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
            placeholder="+91 98XXXXXXXX"
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dealer-email"
            className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
          >
            Email *
          </label>
          <input
            id="dealer-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            placeholder="you@company.com"
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="dealer-business-name"
            className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
          >
            Business Name *
          </label>
          <input
            id="dealer-business-name"
            type="text"
            required
            value={form.businessName}
            onChange={(e) => setForm((p) => ({ ...p, businessName: e.target.value }))}
            placeholder="Company / Firm name"
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dealer-business-type"
            className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
          >
            Business Type *
          </label>
          <select
            id="dealer-business-type"
            required
            value={form.businessType}
            onChange={(e) => setForm((p) => ({ ...p, businessType: e.target.value }))}
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          >
            <option value="">Select business type...</option>
            {BUSINESS_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="dealer-experience"
            className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
          >
            Years of Business Experience *
          </label>
          <input
            id="dealer-experience"
            type="number"
            min="0"
            max="80"
            required
            value={form.yearsExperience}
            onChange={(e) =>
              setForm((p) => ({ ...p, yearsExperience: e.target.value }))
            }
            placeholder="e.g. 5"
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dealer-city"
            className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
          >
            City *
          </label>
          <input
            id="dealer-city"
            type="text"
            required
            value={form.city}
            onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            placeholder="e.g. Mysuru, Pune, Coimbatore"
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="dealer-state"
            className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
          >
            State *
          </label>
          <select
            id="dealer-state"
            required
            value={form.state}
            onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          >
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="dealer-category"
          className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
        >
          Interested Dealership Category *
        </label>
        <select
          id="dealer-category"
          required
          value={form.interestedCategory}
          onChange={(e) =>
            setForm((p) => ({ ...p, interestedCategory: e.target.value }))
          }
          className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
        >
          <option value="">Select category...</option>
          {DEALERSHIP_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="dealer-message"
          className="block text-xs font-semibold uppercase tracking-wide text-stone-700"
        >
          Additional Message (Optional)
        </label>
        <textarea
          id="dealer-message"
          rows={3}
          value={form.message}
          onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
          placeholder="Tell us about your showroom, warehouse, or customer network..."
          className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange-700 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting ? "Submitting Application..." : "Apply for Dealership"}
      </button>
    </form>
  );
}
