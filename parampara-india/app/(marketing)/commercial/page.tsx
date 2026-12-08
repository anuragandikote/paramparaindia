import ProductCard from "@/components/common/productCard";
import CommercialEnquiryForm from "@/components/commercial/CommercialEnquiryForm";
import SavingsCalculator from "@/components/home/savingsCalculator";
import { commercialProducts } from "@/data/products";
import { industries } from "@/data/industries";
import Link from "next/link";

export const metadata = {
  title: "Commercial Wood Gasifier Stoves for Hotels, Temples & Hostels",
  description:
    "Reduce your commercial kitchen's fuel expenses with Parampara forced-air wood gasifier stoves. Models for 25 to 1,000+ meals. Request a free consultation or live demo.",
  alternates: {
    canonical: "/commercial",
  },
};

export default async function CommercialPage({
  searchParams,
}: {
  searchParams: Promise<{ model?: string; intent?: string }>;
}) {
  const params = await searchParams;
  const defaultModel = params?.model || "W4";
  const defaultIntent = params?.intent === "demo" ? "demo" : "consultation";

  return (
    <>
      <section className="border-b border-stone-200 bg-stone-900 py-14 text-white md:py-20">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-12 lg:items-start md:px-8">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-400">
              B2B &amp; Institutional Kitchens
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl md:leading-tight">
              Reduce Your Commercial Kitchen&apos;s Fuel Expenses with Parampara.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-stone-300">
              Engineered in Bengaluru for hotels, restaurants, temples, hostels,
              caterers, marriage halls, institutional kitchens, and food manufacturers.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              {industries.slice(0, 8).map((ind) => (
                <Link
                  key={ind.id}
                  href={ind.landingHref}
                  className="rounded-lg border border-stone-700 bg-stone-800/70 px-3 py-2 text-center text-xs font-medium text-stone-200 hover:border-orange-500 hover:text-white"
                >
                  {ind.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-white p-6 text-stone-900 shadow-lg lg:col-span-6">
            <h2 className="text-xl font-bold text-stone-900">
              Commercial Consultation &amp; Live Demo
            </h2>
            <p className="mt-1 mb-5 text-sm text-stone-600">
              Share your kitchen scale and current LPG spend. Our team will recommend
              the right stove model and arrange a demonstration.
            </p>
            <CommercialEnquiryForm
              defaultModel={defaultModel}
              defaultIntent={defaultIntent}
              sourcePage="/commercial"
            />
          </div>
        </div>
      </section>

      <section className="bg-[#FAF7F2] py-14 md:py-16">
        <div className="container mx-auto px-4 md:px-8">
          <h2 className="text-2xl font-bold text-stone-900 md:text-3xl">
            Commercial &amp; Semi-Commercial Stove Models
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Select W2/W3 to order via WhatsApp or request a custom quotation for W4/W8 bulk capacity.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {commercialProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <SavingsCalculator
        sectionId="commercial-savings"
        title="Commercial Kitchen Fuel Savings Estimator"
        defaultModel="W4"
      />
    </>
  );
}
