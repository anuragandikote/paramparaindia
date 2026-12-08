import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { industries } from "@/data/industries";

export const metadata = {
  title: "Industries We Serve | Commercial & Domestic Cooking Solutions",
  description:
    "Explore Parampara wood gasifier stove solutions for hotels, restaurants, temples, hostels, caterers, marriage halls, food carts, and institutional kitchens.",
  alternates: {
    canonical: "/industries",
  },
};

export default function IndustriesPage() {
  return (
    <section className="bg-[#FAF7F2] py-12 md:py-16">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
            Sector-Specific Solutions
          </p>
          <h1 className="mt-2 text-3xl font-bold text-stone-900 md:text-4xl">
            Industries We Serve Across India
          </h1>
          <p className="mt-3 text-base text-stone-600">
            Select your kitchen category to see recommended stove models, operating
            guidance, and estimated fuel savings.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((industry) => (
            <Link
              key={industry.id}
              href={industry.landingHref}
              className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition-all hover:shadow-md"
            >
              <div className="relative h-48 w-full bg-stone-100">
                <Image
                  src={industry.image}
                  alt={industry.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-lg font-bold text-stone-900 group-hover:text-orange-700">
                  {industry.name}
                </h2>
                <p className="mt-2 flex-1 text-sm text-stone-600">
                  {industry.shortDescription}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-orange-700">
                  Explore {industry.name} Solution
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
