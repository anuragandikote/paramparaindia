import Link from "next/link";
import Breadcrumbs from "@/components/common/breadcrumbNavigator";
import { ADDRESS, CONTACT_EMAIL, PHONES, SITE_NAME, SITE_URL } from "@/data/site";

export const metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for Parampara India (paramparaindia.in) covering website visitors, WhatsApp and phone enquiries, analytics, and authorised Google OAuth CRM access.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

const sections = [
  { id: "introduction", title: "1. Introduction & Business Identification" },
  { id: "visitor-data", title: "2. Information Collected from Website Visitors" },
  { id: "enquiry-forms", title: "3. Customer Information from Enquiry Forms" },
  { id: "whatsapp-phone", title: "4. WhatsApp & Phone Enquiries" },
  { id: "google-oauth-crm", title: "5. Google OAuth for Authorised CRM Users" },
  { id: "google-account-use", title: "6. Use of Google Account Information" },
  { id: "storage-processing", title: "7. How Enquiries Are Stored & Processed" },
  { id: "cookies-analytics", title: "8. Cookies & Consent Preferences" },
  { id: "ga-advertising", title: "9. Google Analytics & Advertising Technologies" },
  { id: "sales-support", title: "10. Sales Follow-Ups & Customer Support" },
  { id: "data-security", title: "11. Data Security Practices" },
  { id: "retention-deletion", title: "12. Data Retention & Deletion" },
  { id: "third-parties", title: "13. Third-Party Service Providers" },
  { id: "privacy-rights", title: "14. Your Privacy Rights" },
  { id: "policy-updates", title: "15. Policy Updates" },
  { id: "contact", title: "16. Contact for Privacy Questions" },
];

export default function PrivacyPolicyPage() {
  return (
    <section className="bg-[#FAF7F2] py-12 md:py-16">
      <div className="container mx-auto px-4 md:px-8">
        <div className="mx-auto max-w-4xl">
          <Breadcrumbs />

          <header className="mt-6 border-b border-stone-200 pb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
              Legal &amp; Data Protection
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900 md:text-4xl">
              Privacy Policy
            </h1>
            <p className="mt-3 text-sm text-stone-600">
              Last updated: <time dateTime="2026-12-08">8 December 2026</time> · Applies to{" "}
              <a href={SITE_URL} className="font-medium text-orange-700 hover:underline">
                {SITE_URL}
              </a>
            </p>
          </header>

          {/* Scope Notice */}
          <div className="mt-6 rounded-xl border border-stone-200 bg-white p-5 text-sm leading-relaxed text-stone-700">
            <strong className="text-stone-900">Two User Groups Covered:</strong> This Privacy
            Policy clearly distinguishes between <strong>(A) Public Website Visitors &amp; Customers</strong>{" "}
            browsing {SITE_NAME} or submitting product enquiries, and{" "}
            <strong>(B) Authorised Employees &amp; CRM Users</strong> signing into our
            internal Customer Relationship Management (CRM) system via Google OAuth.
          </div>

          {/* Table of Contents */}
          <nav
            aria-label="Table of contents"
            className="mt-6 rounded-xl border border-stone-200 bg-white p-6"
          >
            <h2 className="text-sm font-bold uppercase tracking-wider text-stone-900">
              Table of Contents
            </h2>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              {sections.map((sec) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    className="text-stone-700 hover:text-orange-700 hover:underline"
                  >
                    {sec.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Policy Body */}
          <article className="mt-8 space-y-8 rounded-xl border border-stone-200 bg-white p-6 text-sm leading-relaxed text-stone-700 md:p-10 md:text-base">
            <section id="introduction">
              <h2 className="text-xl font-bold text-stone-900">
                1. Introduction &amp; Business Identification
              </h2>
              <p className="mt-3">
                {SITE_NAME} (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) manufactures and sells
                domestic, semi-commercial, and commercial wood gasifier stoves from Bengaluru,
                Karnataka, India. Our showroom and operations address is {ADDRESS.line}.
              </p>
            </section>

            <section id="visitor-data">
              <h2 className="text-xl font-bold text-stone-900">
                2. Information Collected from Public Website Visitors
              </h2>
              <p className="mt-3">
                When you browse {SITE_URL} without submitting a form, we do not collect your
                name, phone number, or email address. Where analytics consent is granted,
                standard technical and session data may be recorded, including pages visited,
                product pages viewed, device/browser type, referral source, and UTM campaign
                parameters.
              </p>
            </section>

            <section id="enquiry-forms">
              <h2 className="text-xl font-bold text-stone-900">
                3. Customer Contact Information Collected Through Enquiry Forms
              </h2>
              <p className="mt-3">
                When you submit our Contact form, Commercial Consultation / Demo Request form,
                or Stove Selection Quiz, we collect the details you voluntarily provide, which
                may include:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Your name, phone number, and optional email address.</li>
                <li>Business name, city, and business category (for commercial enquiries).</li>
                <li>Daily cooking capacity, existing monthly LPG spend, and interested stove model.</li>
                <li>Any additional requirements or messages you enter.</li>
                <li>Marketing attribution context (landing page, traffic source, and UTM campaign).</li>
              </ul>
            </section>

            <section id="whatsapp-phone">
              <h2 className="text-xl font-bold text-stone-900">
                4. Information Collected Through WhatsApp &amp; Phone Enquiries
              </h2>
              <p className="mt-3">
                {SITE_NAME} currently processes product purchases and commercial quotations
                through WhatsApp, direct telephone calls, our Bengaluru showroom, and our
                sales team (there is no online checkout or online payment collection on the
                website). Clicking a WhatsApp link on our website opens a conversation with
                our business WhatsApp number ({PHONES[0].display}) with a pre-filled product or
                enquiry message. Any information you share during a WhatsApp chat or phone call
                (such as your name, phone number, delivery city, and order requirements) is
                handled by our sales team to assist with your enquiry or order.
              </p>
            </section>

            <section id="google-oauth-crm">
              <h2 className="text-xl font-bold text-stone-900">
                5. Google OAuth Authentication for Authorised CRM Users
              </h2>
              <p className="mt-3">
                Our internal CRM dashboard (<code>/admin</code>) is strictly restricted to
                authorised {SITE_NAME} employees, sales staff, and administrators. Public
                website visitors and customers cannot register or sign into the CRM.
              </p>
              <p className="mt-2">
                Authorised team members sign in using Google OAuth 2.0 (or authorised internal
                credentials). Access is enforced against an explicit email allowlist
                configured by {SITE_NAME}. Any Google account not on the authorised allowlist
                is denied access.
              </p>
            </section>

            <section id="google-account-use">
              <h2 className="text-xl font-bold text-stone-900">
                6. Use of Google Account Information
              </h2>
              <p className="mt-3">
                When an authorised staff member signs in with Google OAuth, we request only
                basic profile scope information from Google:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li><strong>Email address:</strong> Used to verify authorisation against our internal staff allowlist and identify the CRM user.</li>
                <li><strong>Name and profile picture:</strong> Used to display the staff member&apos;s identity inside the internal CRM interface.</li>
              </ul>
              <p className="mt-2">
                We do not request access to Gmail, Google Drive, Contacts, Calendar, or any
                other sensitive Google Workspace data, and we do not sell or share Google
                account data with third parties for advertising.
              </p>
            </section>

            <section id="storage-processing">
              <h2 className="text-xl font-bold text-stone-900">
                7. How Customer Enquiries Are Stored &amp; Processed
              </h2>
              <p className="mt-3">
                Enquiries submitted through website forms are stored in our PostgreSQL database
                managed via Prisma ORM so our sales team can track lead status (such as New,
                Contacted, Qualified, Demo Scheduled, Quotation Sent, Negotiation, Won, or
                Lost), assign follow-ups, and record offline/assisted order details.
              </p>
            </section>

            <section id="cookies-analytics">
              <h2 className="text-xl font-bold text-stone-900">
                8. Use of Cookies &amp; Consent Preferences
              </h2>
              <p className="mt-3">
                We use essential browser storage/cookies to remember your analytics consent
                choice, attribution parameters for the current session, and (for authorised
                CRM staff only) encrypted authentication session cookies. You can accept or
                decline analytics cookies via the consent banner on the website or clear
                cookies in your browser settings.
              </p>
            </section>

            <section id="ga-advertising">
              <h2 className="text-xl font-bold text-stone-900">
                9. Google Analytics &amp; Advertising Technologies
              </h2>
              <p className="mt-3">
                Our website uses Google Analytics 4 (Measurement ID: <code>G-2LB5XHEMS7</code>)
                to understand website traffic, product interest, and enquiry conversions. Where
                configured by {SITE_NAME}, Google Tag Manager, Google Ads conversion tags, or
                Meta Pixel may also be enabled. We do not pass sensitive personal information
                (such as phone numbers or email addresses) into analytics event payloads.
              </p>
            </section>

            <section id="sales-support">
              <h2 className="text-xl font-bold text-stone-900">
                10. How Information Is Used for Sales Follow-Ups &amp; Support
              </h2>
              <p className="mt-3">
                Customer contact and enquiry details are used solely to:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Respond to product, pricing, availability, and delivery enquiries.</li>
                <li>Provide stove model recommendations and commercial quotations.</li>
                <li>Schedule live product demonstrations at our Bengaluru showroom or via video.</li>
                <li>Coordinate offline/WhatsApp order fulfillment and after-sales support.</li>
              </ul>
            </section>

            <section id="data-security">
              <h2 className="text-xl font-bold text-stone-900">
                11. Data Security Practices
              </h2>
              <p className="mt-3">
                We apply role-based access controls, allowlisted Google OAuth authentication
                for CRM access, HTTPS encryption in transit, and server-side input validation.
                While we take reasonable technical measures to protect your information, no
                internet transmission or storage system can be guaranteed 100% secure.
              </p>
            </section>

            <section id="retention-deletion">
              <h2 className="text-xl font-bold text-stone-900">
                12. Data Retention &amp; Deletion
              </h2>
              <p className="mt-3">
                Our retention practices depend on the nature of the record and operational
                needs:
              </p>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Unconverted enquiries:</strong> Retained for up to 12 months after
                  the last meaningful interaction, followed by deletion or anonymisation unless
                  a legitimate retention requirement applies.
                </li>
                <li>
                  <strong>Converted customer records:</strong> Retained only as long as
                  necessary for customer service, after-sales support, business purposes, and
                  applicable legal obligations.
                </li>
                <li>
                  <strong>Financial and tax records:</strong> Retained according to applicable
                  statutory requirements.
                </li>
              </ul>
              <p className="mt-2">
                You may request deletion or correction of your personal contact details at any
                time by contacting us.
              </p>
            </section>

            <section id="third-parties">
              <h2 className="text-xl font-bold text-stone-900">
                13. Third-Party Service Providers
              </h2>
              <p className="mt-3">
                Depending on active configuration, the following third-party services may
                process limited technical or communication data on our behalf:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li><strong>Google LLC:</strong> Google Analytics 4 and Google OAuth 2.0 (for authorised CRM staff login).</li>
                <li><strong>WhatsApp (Meta Platforms):</strong> When you initiate a WhatsApp chat with our business number.</li>
                <li><strong>YouTube (Google LLC):</strong> Embedded product demonstration videos on product and video pages.</li>
                <li><strong>Google Maps:</strong> Embedded showroom location map where displayed.</li>
              </ul>
            </section>

            <section id="privacy-rights">
              <h2 className="text-xl font-bold text-stone-900">
                14. Customer Privacy Rights
              </h2>
              <p className="mt-3">
                Subject to applicable Indian law (including the Digital Personal Data Protection
                Act, 2023, where applicable), you may request access to, correction of, or
                deletion of personal contact data you have submitted through our website forms,
                or withdraw analytics cookie consent.
              </p>
            </section>

            <section id="policy-updates">
              <h2 className="text-xl font-bold text-stone-900">
                15. Policy Updates
              </h2>
              <p className="mt-3">
                We may update this Privacy Policy periodically to reflect operational, legal,
                or technical changes. The updated version will be posted on this page with a
                revised &ldquo;Last updated&rdquo; date.
              </p>
            </section>

            <section id="contact">
              <h2 className="text-xl font-bold text-stone-900">
                16. Contact Information for Privacy Questions
              </h2>
              <p className="mt-3">
                For any privacy-related questions or data deletion requests, please contact:
              </p>
              <div className="mt-3 rounded-lg bg-stone-50 p-4 text-sm">
                <p className="font-semibold text-stone-900">{SITE_NAME}</p>
                <p className="mt-1">{ADDRESS.line}</p>
                <p className="mt-1">
                  Email:{" "}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-orange-700 hover:underline">
                    {CONTACT_EMAIL}
                  </a>
                </p>
                <p className="mt-1">
                  Phone:{" "}
                  <a href={`tel:${PHONES[0].tel}`} className="text-orange-700 hover:underline">
                    {PHONES[0].display}
                  </a>
                </p>
              </div>
            </section>

            <div className="border-t border-stone-200 pt-6 text-sm">
              <Link href="/terms-and-conditions" className="font-semibold text-orange-700 hover:underline">
                Read our Terms &amp; Conditions →
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
