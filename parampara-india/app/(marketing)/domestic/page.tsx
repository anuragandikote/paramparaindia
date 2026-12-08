import Link from "next/link";
import ProductCard from "@/components/common/productCard";
import ProductVideoDemo from "@/components/shared/ProductVideoDemo";
import SavingsCalculator from "@/components/home/savingsCalculator";
import { domesticProducts } from "@/data/products";

export const revalidate = 3600;

export const metadata = {
  title: "Domestic Wood Gasifier Stoves for Homes & Small Kitchens",
  description:
    "Shop Parampara domestic wood gasifier stoves (W1, W1A, W2, W3) online. Cast-iron forced-air combustion for homes and small kitchens with PAN India delivery.",
  alternates: {
    canonical: "/domestic",
  },
};

export default function DomesticPage() {
  return (
    <>
      <section className="border-b border-stone-200 bg-[#FAF7F2] py-14 md:py-20">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-12 lg:items-center md:px-8">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
              Home &amp; Small Kitchen Range
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 md:text-5xl">
              Domestic Wood Gasifier Stoves for Indian Homes
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-700">
              Reduce LPG cylinder dependence with compact cast-iron forced-air wood
              gasifier stoves. Suitable for daily family cooking, farmhouses, and small
              kitchens. Order via WhatsApp, phone, or our Bengaluru showroom with PAN India delivery.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#domestic-models"
                className="rounded-lg bg-orange-700 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-800"
              >
                Shop Domestic Models
              </a>
              <Link
                href="/quiz"
                className="rounded-lg border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-900 hover:bg-stone-50"
              >
                Find Your Model
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ProductVideoDemo
              title="Domestic Wood Gasifier Stove Demonstration"
              ytVideoId="k-e1-w9Bvdw"
              posterImage="/images/products/W1.webp"
              caption="W1 domestic wood gasifier stove demonstration."
            />
          </div>
        </div>
      </section>

      <section id="domestic-models" className="bg-white py-14 md:py-16">
        <div className="container mx-auto px-4 md:px-8">
          <h2 className="text-2xl font-bold text-stone-900 md:text-3xl">
            Available Domestic &amp; Semi-Commercial Stoves
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Select a model below to buy on WhatsApp or check availability. Prices include GST.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {domesticProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <SavingsCalculator
        sectionId="domestic-savings"
        title="Domestic LPG Savings Estimator"
        defaultModel="W1"
      />
    </>
  );
}
