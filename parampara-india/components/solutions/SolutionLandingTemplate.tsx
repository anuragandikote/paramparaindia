import Link from "next/link";
import ProductCard from "@/components/common/productCard";
import ProductVideoDemo from "@/components/shared/ProductVideoDemo";
import SavingsCalculator from "@/components/home/savingsCalculator";
import CommercialEnquiryForm from "@/components/commercial/CommercialEnquiryForm";
import { products } from "@/data/products";
import { faqs } from "@/data/faqs";

type SolutionLandingTemplateProps = {
  eyebrow: string;
  headline: string;
  subheadline: string;
  problemTitle: string;
  problemDescription: string;
  solutionTitle: string;
  solutionDescription: string;
  recommendedModels: string[];
  defaultCategory: string;
  sourcePage: string;
  posterImage?: string;
  ytVideoId?: string;
};

export default function SolutionLandingTemplate({
  eyebrow,
  headline,
  subheadline,
  problemTitle,
  problemDescription,
  solutionTitle,
  solutionDescription,
  recommendedModels,
  defaultCategory,
  sourcePage,
  posterImage = "/images/banner/website-banner.webp",
  ytVideoId = "fjy_pfygjJc",
}: SolutionLandingTemplateProps) {
  const matchedProducts = products.filter((p) =>
    recommendedModels.includes(p.model)
  );
  const displayProducts = matchedProducts.length > 0 ? matchedProducts : products.slice(0, 3);
  const defaultModel = displayProducts[0]?.model || "W4";

  return (
    <>
      <section className="border-b border-stone-200 bg-[#FAF7F2] py-14 md:py-20">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-12 lg:items-center md:px-8">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
              {eyebrow}
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 md:text-5xl">
              {headline}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-700">
              {subheadline}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#enquiry-form"
                className="rounded-lg bg-orange-700 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-800"
              >
                Request Consultation &amp; Demo
              </a>
              <Link
                href="/products"
                className="rounded-lg border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-900 hover:bg-stone-50"
              >
                Compare All Models
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ProductVideoDemo
              title={headline}
              ytVideoId={ytVideoId}
              posterImage={posterImage}
              caption="Actual Parampara Wood Gasifier Stove demonstration."
            />
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container mx-auto grid gap-6 px-4 md:grid-cols-2 md:px-8">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              The Challenge
            </p>
            <h2 className="mt-2 text-xl font-bold text-stone-900">{problemTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              {problemDescription}
            </p>
          </div>
          <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">
              The Parampara Solution
            </p>
            <h2 className="mt-2 text-xl font-bold text-stone-900">{solutionTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-700">
              {solutionDescription}
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-stone-200 bg-[#FAF7F2] py-14">
        <div className="container mx-auto px-4 md:px-8">
          <h2 className="text-2xl font-bold text-stone-900 md:text-3xl">
            Recommended Stove Models
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <SavingsCalculator
        sectionId="solution-savings"
        title="Estimate Your Monthly Fuel Savings"
        defaultModel={defaultModel}
      />

      <section id="enquiry-form" className="bg-white py-16">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-12 md:px-8">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-bold text-stone-900 md:text-3xl">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 space-y-3">
              {faqs.slice(0, 5).map((faq) => (
                <details
                  key={faq.id}
                  className="rounded-lg border border-stone-200 bg-stone-50 p-4"
                >
                  <summary className="cursor-pointer text-sm font-semibold text-stone-900">
                    {faq.question}
                  </summary>
                  <p className="mt-2 text-xs leading-relaxed text-stone-600">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-[#FAF7F2] p-6 lg:col-span-7">
            <h2 className="text-xl font-bold text-stone-900">
              Request a Free Consultation or Live Demo
            </h2>
            <p className="mt-1 mb-5 text-sm text-stone-600">
              Tell us about your kitchen scale and we will recommend the right stove.
            </p>
            <CommercialEnquiryForm
              defaultModel={defaultModel}
              defaultCategory={defaultCategory}
              sourcePage={sourcePage}
            />
          </div>
        </div>
      </section>
    </>
  );
}
