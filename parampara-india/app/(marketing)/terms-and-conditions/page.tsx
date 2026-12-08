import Link from "next/link";
import Breadcrumbs from "@/components/common/breadcrumbNavigator";
import {
  ADDRESS,
  CONTACT_EMAIL,
  PHONES,
  SITE_NAME,
  SITE_URL,
  WARRANTY_AND_BLOWER_CARE,
} from "@/data/site";

export const metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and Conditions for using the Parampara India website and ordering wood gasifier stoves via WhatsApp, telephone, or offline showroom.",
  alternates: {
    canonical: "/terms-and-conditions",
  },
};

const sections = [
  { id: "website-usage", title: "1. Website Usage" },
  { id: "product-descriptions", title: "2. Product Descriptions & Specifications" },
  { id: "pricing", title: "3. Product Pricing" },
  { id: "availability", title: "4. Product Availability" },
  { id: "enquiry-quotation", title: "5. Enquiry & Quotation Process" },
  { id: "whatsapp-offline", title: "6. WhatsApp & Offline Ordering" },
  { id: "payment-arrangements", title: "7. Payment Arrangements" },
  { id: "shipping-delivery", title: "8. Shipping & Delivery" },
  { id: "warranty-support", title: "9. Warranty & After-Sales Support" },
  { id: "intellectual-property", title: "10. Intellectual Property" },
  { id: "limitation-liability", title: "11. Limitation of Liability" },
  { id: "content-accuracy", title: "12. Website Content Accuracy" },
  { id: "changes", title: "13. Changes to Terms" },
  { id: "contact", title: "14. Contact Information" },
];

export default function TermsAndConditionsPage() {
  return (
    <section className="bg-[#FAF7F2] py-12 md:py-16">
      <div className="container mx-auto px-4 md:px-8">
        <div className="mx-auto max-w-4xl">
          <Breadcrumbs />

          <header className="mt-6 border-b border-stone-200 pb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
              Website &amp; Sales Terms
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900 md:text-4xl">
              Terms and Conditions
            </h1>
            <p className="mt-3 text-sm text-stone-600">
              Last updated: <time dateTime="2026-12-08">8 December 2026</time> · Applies to{" "}
              <a href={SITE_URL} className="font-medium text-orange-700 hover:underline">
                {SITE_URL}
              </a>
            </p>
          </header>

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

          {/* Terms Body */}
          <article className="mt-8 space-y-8 rounded-xl border border-stone-200 bg-white p-6 text-sm leading-relaxed text-stone-700 md:p-10 md:text-base">
            <section id="website-usage">
              <h2 className="text-xl font-bold text-stone-900">1. Website Usage</h2>
              <p className="mt-3">
                By accessing or using {SITE_URL}, operated by {SITE_NAME} (Bengaluru,
                Karnataka, India), you agree to these Terms and Conditions. You may use this
                website for lawful informational, enquiry, and purchasing-consultation
                purposes. You must not attempt to gain unauthorised access to internal CRM
                routes, APIs, or server infrastructure.
              </p>
            </section>

            <section id="product-descriptions">
              <h2 className="text-xl font-bold text-stone-900">
                2. Product Descriptions &amp; Specifications
              </h2>
              <p className="mt-3">
                Product descriptions, cooking capacities, fuel guidance, and savings
                calculator outputs on this website are provided to help customers evaluate
                suitable wood gasifier stove models. Actual cooking performance, fuel
                consumption, and savings depend on fuel moisture, wood/biomass type, vessel
                size, cooking duration, and adherence to operating instructions.
              </p>
            </section>

            <section id="pricing">
              <h2 className="text-xl font-bold text-stone-900">3. Product Pricing</h2>
              <p className="mt-3">
                Listed prices on the website are shown in Indian Rupees (INR) and indicate
                whether GST is included. Shipping, freight, or special installation charges
                (where applicable) are communicated separately by our sales team before you
                confirm an order. Prices are subject to revision without prior notice,
                though confirmed quotations remain valid for the period stated in the
                quotation.
              </p>
            </section>

            <section id="availability">
              <h2 className="text-xl font-bold text-stone-900">4. Product Availability</h2>
              <p className="mt-3">
                Domestic, semi-commercial, and commercial stove models are subject to
                manufacturing schedules and stock availability at our Bengaluru facility.
                Commercial models may be manufactured to order. Availability is confirmed by
                our sales team at the time of enquiry.
              </p>
            </section>

            <section id="enquiry-quotation">
              <h2 className="text-xl font-bold text-stone-900">
                5. Enquiry &amp; Quotation Process
              </h2>
              <p className="mt-3">
                Submitting an enquiry form, stove quiz, or commercial consultation request on
                this website does not constitute a binding sale contract. Following your
                enquiry, our sales team will review your kitchen requirements, recommend an
                appropriate model, and share a formal quotation or order confirmation details.
              </p>
            </section>

            <section id="whatsapp-offline">
              <h2 className="text-xl font-bold text-stone-900">
                6. WhatsApp &amp; Offline Ordering
              </h2>
              <p className="mt-3">
                {SITE_NAME} currently accepts orders exclusively through WhatsApp, direct
                telephone calls, our physical showroom in Bengaluru, and our direct sales
                team. There is no online shopping cart checkout on this website. An order is
                considered accepted only after our sales team confirms model availability,
                total payable amount (including delivery charges if applicable), and dispatch
                details with you.
              </p>
            </section>

            <section id="payment-arrangements">
              <h2 className="text-xl font-bold text-stone-900">7. Payment Arrangements</h2>
              <p className="mt-3">
                This website does not collect online payments directly. All payment
                arrangements (such as bank transfer, UPI, or showroom payment) are confirmed
                directly with the {SITE_NAME} sales team prior to dispatch or at the showroom.
              </p>
            </section>

            <section id="shipping-delivery">
              <h2 className="text-xl font-bold text-stone-900">8. Shipping &amp; Delivery</h2>
              <p className="mt-3">
                PAN India delivery is coordinated from Bengaluru through transport or courier
                partners. Applicable freight charges, estimated dispatch timelines, and
                delivery terms are confirmed by our sales team prior to order confirmation.
              </p>
            </section>

            <section id="warranty-support">
              <h2 className="text-xl font-bold text-stone-900">
                9. Warranty &amp; After-Sales Support
              </h2>
              <p className="mt-3">{WARRANTY_AND_BLOWER_CARE}</p>
              <p className="mt-2">
                After-sales guidance and spare parts assistance are provided through our
                Bengaluru support team via phone and WhatsApp. Warranty coverage is subject
                to proper operating conditions and excludes misuse, wet/unsuitable fuel damage,
                or failure to remove the blower after cooking.
              </p>
            </section>

            <section id="intellectual-property">
              <h2 className="text-xl font-bold text-stone-900">10. Intellectual Property</h2>
              <p className="mt-3">
                All trademarks, brand names, product photographs, demonstration videos, text,
                and website design elements on {SITE_URL} belong to {SITE_NAME} or are used
                with permission. You may not copy, reproduce, or redistribute website content
                for commercial use without prior written permission.
              </p>
            </section>

            <section id="limitation-liability">
              <h2 className="text-xl font-bold text-stone-900">
                11. Limitation of Liability
              </h2>
              <p className="mt-3">
                To the extent permitted by applicable Indian law, {SITE_NAME} shall not be
                liable for indirect, incidental, or consequential damages arising from use of
                this website, reliance on indicative savings calculator estimates, or improper
                operation of stove equipment contrary to provided safety and blower care
                instructions.
              </p>
            </section>

            <section id="content-accuracy">
              <h2 className="text-xl font-bold text-stone-900">
                12. Website Content Accuracy
              </h2>
              <p className="mt-3">
                While we strive to keep product specifications, prices, and descriptions
                accurate and current, typographical or technical errors may occasionally occur.
                In the event of a discrepancy, the specifications and pricing confirmed in
                writing by our sales team shall prevail.
              </p>
            </section>

            <section id="changes">
              <h2 className="text-xl font-bold text-stone-900">13. Changes to Terms</h2>
              <p className="mt-3">
                We may revise these Terms and Conditions from time to time by updating this
                page. Continued use of the website after updates constitutes acceptance of the
                revised terms.
              </p>
            </section>

            <section id="contact">
              <h2 className="text-xl font-bold text-stone-900">14. Contact Information</h2>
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
                  {PHONES.map((p, idx) => (
                    <span key={p.tel}>
                      {idx > 0 && " · "}
                      <a href={`tel:${p.tel}`} className="text-orange-700 hover:underline">
                        {p.display}
                      </a>
                    </span>
                  ))}
                </p>
              </div>
            </section>

            <div className="border-t border-stone-200 pt-6 text-sm">
              <Link href="/privacy-policy" className="font-semibold text-orange-700 hover:underline">
                Read our Privacy Policy →
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
