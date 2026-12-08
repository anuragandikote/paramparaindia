import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { industries } from "@/data/industries";

export default function IndustriesSection() {
  return (
    <section id="industries" className="bg-white py-16 md:py-20">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
              Applications Across India
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 md:text-4xl">
              Industries We Serve
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 md:text-base">
              Built for kitchens where reliable heat and lower cooking fuel expenditure matter every day.
            </p>
          </div>
          <Link
            href="/industries"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-700 hover:text-orange-800"
          >
            Explore all industries
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((industry) => (
            <Link
              key={industry.id}
              href={industry.landingHref}
              className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition-all hover:border-stone-300 hover:shadow-md"
            >
              <div className="relative h-44 w-full overflow-hidden bg-stone-100">
                <Image
                  src={industry.image}
                  alt={industry.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-bold text-stone-900 group-hover:text-orange-700">
                  {industry.name}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-stone-600">
                  {industry.shortDescription}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-orange-700">
                  View solution
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
