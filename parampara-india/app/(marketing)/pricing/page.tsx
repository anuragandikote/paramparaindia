import Link from "next/link";
import { allProducts, formatInr } from "@/data/products";
import { isYearEndOfferActive, WARRANTY_AND_BLOWER_CARE } from "@/data/site";

export const revalidate = 3600;

export const metadata = {
  title: "Wood Gasifier Stove Price List in India (GST Included)",
  description:
    "Transparent pricing for Parampara India domestic and commercial wood gasifier stoves (W1, W1A, W2, W3, W4, W8). All prices GST included.",
  alternates: {
    canonical: "/pricing",
  },
};

export default function PricingPage() {
  const yearEndActive = isYearEndOfferActive();
  return (
    <section className="bg-[#FAF7F2] py-12 md:py-16">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
            Transparent Manufacturer Pricing
          </p>
          <h1 className="mt-2 text-3xl font-bold text-stone-900 md:text-4xl">
            Wood Gasifier Stove Price List
          </h1>
          <p className="mt-3 text-base text-stone-600">
            All listed prices include GST. Domestic and semi-commercial models (W1–W3)
            can be ordered via WhatsApp, phone, or our Bengaluru showroom; commercial
            models (W4, W8, W14) are supported with custom quotations and live demonstrations.
          </p>
        </div>

        <div className="mt-10 overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-600">
              <tr>
                <th className="px-5 py-4">Model</th>
                <th className="px-5 py-4">Segment</th>
                <th className="px-5 py-4">Cooking Capacity</th>
                <th className="px-5 py-4">Suitable For</th>
                <th className="px-5 py-4">Price (GST incl.)</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {allProducts.map((product) => (
                <tr key={product.id} className="hover:bg-stone-50/70">
                  <td className="px-5 py-4 font-bold text-stone-900">{product.model}</td>
                  <td className="px-5 py-4 capitalize text-stone-600">{product.segment}</td>
                  <td className="px-5 py-4 text-stone-800">{product.capacityLabel}</td>
                  <td className="px-5 py-4 text-stone-600">{product.suitableFor}</td>
                  <td className="px-5 py-4 font-bold text-stone-900">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span>{formatInr(product.price)}</span>
                      {yearEndActive && product.discountLabel && product.originalPrice > product.price && (
                        <>
                          <span className="text-xs font-normal text-stone-400 line-through">
                            {formatInr(product.originalPrice)}
                          </span>
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
                            {product.discountLabel}
                          </span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {product.hasPage ? (
                      <Link
                        href={`/products/${product.id}`}
                        className="font-semibold text-orange-700 hover:underline"
                      >
                        {product.purchasableOnline ? "View & Order" : "View & Quote"}
                      </Link>
                    ) : (
                      <Link
                        href={`/commercial?model=${product.model}`}
                        className="font-semibold text-stone-700 hover:underline"
                      >
                        Enquire
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-stone-800">
          {WARRANTY_AND_BLOWER_CARE}
        </div>
      </div>
    </section>
  );
}
