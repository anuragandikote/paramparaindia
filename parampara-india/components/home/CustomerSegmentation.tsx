import Link from "next/link";
import { ArrowRight, Building2, Home } from "lucide-react";

export default function CustomerSegmentation() {
  return (
    <section className="bg-white py-14 md:py-16">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Domestic */}
          <div className="flex flex-col justify-between rounded-xl border border-stone-200 bg-[#FAF7F2] p-7">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-700">
                <Home className="h-5 w-5" />
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-orange-700">
                For Households &amp; Small Kitchens
              </p>
              <h2 className="mt-1.5 text-2xl font-bold text-stone-900">
                Domestic Cooking Solutions
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                Compact W1, W1A, and W2 wood gasifier stoves built for daily family
                cooking, farmhouses, and small kitchens. Order via WhatsApp, phone, or
                our Bengaluru showroom with PAN India delivery.
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/domestic"
                className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-stone-800"
              >
                Shop Domestic Stoves
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Commercial */}
          <div className="flex flex-col justify-between rounded-xl border border-stone-800 bg-stone-900 p-7 text-white">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-orange-600/20 text-orange-400">
                <Building2 className="h-5 w-5" />
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-orange-400">
                For Hotels, Temples, Caterers &amp; Institutions
              </p>
              <h2 className="mt-1.5 text-2xl font-bold text-white">
                Commercial Cooking Solutions
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-300">
                Heavy-duty W2, W3, W4, and W8 models engineered for 25 to 1,000+ daily
                meals. Request a custom quotation, schedule a live demonstration, or
                consult our Bengaluru engineering team.
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/commercial"
                className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
              >
                Request Commercial Consultation
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
