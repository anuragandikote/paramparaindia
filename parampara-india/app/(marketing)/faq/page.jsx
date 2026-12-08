import Script from "next/script";
import Breadcrumbs from "@/components/common/breadcrumbNavigator";
import { faqs } from "@/data/faqs";

export const metadata = {
  title: "Frequently Asked Questions | Wood Gasifier Stoves",
  description:
    "Verified answers on how Parampara wood gasifier stoves work, suitable fuels, electricity requirements, warranty, PAN India delivery, and model selection.",
  alternates: {
    canonical: "/faq",
  },
};

export default function FaqPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <section className="bg-[#FAF7F2] py-12 md:py-16">
      <Script
        id="faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="container mx-auto px-4 md:px-8">
        <header className="max-w-3xl">
          <Breadcrumbs />
          <h1 className="mt-4 text-3xl font-bold text-stone-900 md:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-base text-stone-600">
            Everything you need to know about Parampara wood gasifier stoves, fuel
            requirements, blower care, warranty, and PAN India delivery.
          </p>
        </header>

        <div className="mt-10 grid max-w-4xl gap-4">
          {faqs.map((item) => (
            <details
              key={item.id}
              className="group rounded-xl border border-stone-200 bg-white p-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-stone-900">
                <span>{item.question}</span>
                <span className="text-orange-700 transition-transform group-open:rotate-180">
                  ▾
                </span>
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-stone-700 md:text-base">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
