import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin, ShieldCheck, Truck } from "lucide-react";
import { STARTING_PRICE_LABEL } from "@/data/products";

export default function Banner() {
  return (
    <section className="border-b border-stone-200 bg-[#FAF7F2]">
      <div className="container mx-auto grid items-center gap-10 px-4 py-12 md:grid-cols-12 md:px-8 md:py-20">
        <div className="md:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-3.5 py-1 text-xs font-semibold text-orange-800">
            <span>Manufactured in Bengaluru</span>
            <span className="text-stone-300">·</span>
            <span>PAN India Delivery</span>
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl lg:text-5xl lg:leading-[1.12]">
            Smarter Cooking. Lower Fuel Costs. Built for India.
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-700 sm:text-lg">
            Discover Parampara Wood Gasifier Stoves for homes, hotels, temples,
            hostels and commercial kitchens.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-700 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-800"
            >
              Explore Our Stoves
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/commercial"
              className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-900 transition-colors hover:bg-stone-50"
            >
              Request a Commercial Demo
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 border-t border-stone-200/80 pt-6 text-xs text-stone-700 sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-orange-700" />
              <span className="font-medium">{STARTING_PRICE_LABEL}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-orange-700" />
              <span className="font-medium">Live Demos at Bengaluru Showroom</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-orange-700" />
              <span className="font-medium">Domestic &amp; Commercial Models</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-5">
          <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-white p-3 shadow-sm">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-stone-100">
              <Image
                src="/images/banner/website-banner.webp"
                alt="Parampara India Wood Gasifier Stove in operation"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
            <div className="mt-3 flex items-center justify-between px-1 text-xs text-stone-600">
              <span className="font-semibold text-stone-900">
                Forced-Air Cast-Iron Gasifier
              </span>
              <span>3 to 1,000+ persons</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
