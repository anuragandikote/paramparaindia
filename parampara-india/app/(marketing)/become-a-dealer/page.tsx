import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Flame,
  MapPin,
  Truck,
  Users,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import DealerApplicationForm from "@/components/dealer/DealerApplicationForm";
import { getWhatsAppLink } from "@/common/getWhatsappLink";
import { SITE_NAME, SITE_URL } from "@/data/site";

export const metadata = {
  title: "Become a Parampara India Dealer | Wood Gasifier Stove Dealership",
  description:
    "Partner with Parampara India to bring forced-air wood gasifier stoves to your city. Recruiting dealers and distributors across Tier 1 and Tier 2 cities in India.",
  alternates: {
    canonical: "/become-a-dealer",
  },
  openGraph: {
    title: `Become a Parampara India Dealer | ${SITE_NAME}`,
    description:
      "Bring smarter cooking solutions to your city. Apply for a Parampara India dealership across domestic and commercial wood gasifier stove models.",
    url: `${SITE_URL}/become-a-dealer`,
    images: [
      {
        url: "/images/products/W4.webp",
        alt: "Parampara India Wood Gasifier Stoves",
      },
    ],
  },
};

const DEALER_PRODUCT_RANGE = [
  {
    id: "w1",
    model: "W1",
    name: "W1 Wood Gasifier Stove",
    price: "₹6,000",
    capacity: "3–10 persons",
    segment: "Domestic",
    image: "/images/products/W1.webp",
  },
  {
    id: "w1a",
    model: "W1A",
    name: "W1A Wood Gasifier Stove",
    price: "₹6,500",
    capacity: "5–15 persons",
    segment: "Domestic",
    image: "/images/products/W1A.webp",
  },
  {
    id: "w2",
    model: "W2",
    name: "W2 Wood Gasifier Stove",
    price: "₹9,000",
    capacity: "10–50 persons",
    segment: "Semi-Commercial",
    image: "/images/products/W2.webp",
  },
  {
    id: "w3",
    model: "W3",
    name: "W3 Wood Gasifier Stove",
    price: "₹10,000",
    capacity: "20–60 persons",
    segment: "Semi-Commercial",
    image: "/images/products/W3.webp",
  },
  {
    id: "w4",
    model: "W4",
    name: "W4 Commercial Wood Gasifier Stove",
    price: "₹20,000",
    capacity: "50–250 persons",
    segment: "Commercial",
    image: "/images/products/W4.webp",
  },
  {
    id: "w8",
    model: "W8",
    name: "W8 Commercial Wood Gasifier Stove",
    price: "₹32,000",
    capacity: "250–1000+ persons",
    segment: "Commercial",
    image: "/images/products/W8.webp",
  },
] as const;

const TIER_1_CITIES = [
  "Bengaluru",
  "Chennai",
  "Hyderabad",
  "Mumbai",
  "Pune",
  "Ahmedabad",
  "Delhi NCR",
  "Kolkata",
];

const TIER_2_CITIES = [
  "Mysuru",
  "Mangaluru",
  "Hubballi-Dharwad",
  "Belagavi",
  "Coimbatore",
  "Madurai",
  "Kochi",
  "Kozhikode",
  "Vijayawada",
  "Visakhapatnam",
  "Nagpur",
  "Nashik",
  "Surat",
  "Vadodara",
  "Jaipur",
  "Indore",
  "Bhopal",
  "Lucknow",
  "Chandigarh",
  "Bhubaneswar",
  "Guwahati",
];

const WHY_PARTNER = [
  {
    icon: Flame,
    title: "Multiple Stove Models",
    body: "Six distinct forced-air wood gasifier models covering households, small eateries, catering kitchens, hotels, and large institutions.",
  },
  {
    icon: Users,
    title: "Domestic & Commercial Applications",
    body: "Serve both home kitchens (W1, W1A) and high-volume commercial operations (W2, W3, W4, W8) from one manufacturing partner.",
  },
  {
    icon: Building2,
    title: "Hospitality & Institutional Demand",
    body: "Strong fit for hotels, hostels, marriage halls, temples, and catering contractors looking to reduce LPG cooking costs.",
  },
  {
    icon: Truck,
    title: "PAN India Shipping",
    body: "Manufactured in Bengaluru with established PAN India dispatch support for dealers and end customers across states.",
  },
];

const DEALER_PROFILES = [
  "Commercial kitchen equipment dealers",
  "Hotel equipment suppliers",
  "Industrial cooking equipment distributors",
  "Hospitality equipment wholesalers",
  "Entrepreneurs with established local networks",
];

export default function BecomeADealerPage() {
  const whatsappHref = getWhatsAppLink({
    message:
      "Hello Parampara India, I am interested in becoming an authorized dealer for wood gasifier stoves in my city. Please share dealership details.",
  });

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Become a Dealer",
        item: `${SITE_URL}/become-a-dealer`,
      },
    ],
  };

  return (
    <div className="bg-[#FAF7F2] text-stone-900">
      <Script
        id="dealer-breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* 1. Hero Section */}
      <section className="border-b border-stone-200 bg-white py-14 md:py-20">
        <div className="container mx-auto grid items-center gap-10 px-4 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-orange-800">
              PAN India Dealership Opportunity
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl md:text-5xl">
              Become a Parampara India Dealer
            </h1>
            <p className="mt-3 text-lg font-medium text-orange-800 md:text-xl">
              Bring smarter cooking solutions to your city.
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-600 md:text-base">
              Parampara India manufactures cast-iron forced-air wood gasifier stoves in
              Bengaluru for domestic and commercial kitchens. We are expanding our
              distribution network across Tier 1 and Tier 2 cities and invite established
              equipment dealers, suppliers, and entrepreneurs to partner with us.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#dealer-application"
                className="inline-flex items-center gap-2 rounded-lg bg-orange-700 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800"
              >
                Apply for Dealership
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#16A34A] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
              >
                <FaWhatsapp className="h-5 w-5" />
                WhatsApp Us
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-[#FAF7F2] p-6">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/products/W4.webp"
                  alt="Parampara India Commercial Wood Gasifier Stove"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <p className="mt-3 text-center text-xs font-medium text-stone-500">
                Engineered in Bengaluru · Cast-Iron Forced-Air Wood Gasifier Stoves
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Why Partner With Parampara India? */}
      <section className="py-14 md:py-16">
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-stone-900 md:text-3xl">
              Why Partner with Parampara India?
            </h2>
            <p className="mt-2 text-sm text-stone-600 md:text-base">
              Built for reliability across Indian domestic and commercial cooking
              environments.
            </p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_PARTNER.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-stone-200 bg-white p-6"
                >
                  <div className="inline-flex rounded-lg bg-orange-100 p-2.5 text-orange-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-stone-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Who Can Become a Dealer? & 4. Dealer Locations */}
      <section className="border-y border-stone-200 bg-white py-14 md:py-16">
        <div className="container mx-auto grid gap-10 px-4 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-bold text-stone-900 md:text-3xl">
              Who Can Become a Dealer?
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              We partner with businesses and entrepreneurs serving kitchen, hospitality,
              and institutional buyers.
            </p>
            <ul className="mt-6 space-y-3">
              {DEALER_PROFILES.map((profile) => (
                <li
                  key={profile}
                  className="flex items-start gap-3 rounded-lg border border-stone-200 bg-[#FAF7F2] px-4 py-3 text-sm font-medium text-stone-800"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" />
                  <span>{profile}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-orange-700" />
              <h2 className="text-2xl font-bold text-stone-900 md:text-3xl">
                Priority Dealer Locations
              </h2>
            </div>
            <p className="mt-2 text-sm text-stone-600">
              We are prioritising Tier 1 and Tier 2 cities across India. Applications from
              other Indian cities are also welcome.
            </p>

            <div className="mt-6 space-y-5">
              <div className="rounded-xl border border-stone-200 bg-[#FAF7F2] p-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-orange-800">
                  Tier 1 Cities
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {TIER_1_CITIES.map((city) => (
                    <span
                      key={city}
                      className="rounded-md border border-stone-200 bg-white px-3 py-1 text-xs font-semibold text-stone-800"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-[#FAF7F2] p-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                  Tier 2 Cities &amp; Regional Hubs
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {TIER_2_CITIES.map((city) => (
                    <span
                      key={city}
                      className="rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Product Range */}
      <section className="py-14 md:py-16">
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-stone-900 md:text-3xl">
              Parampara India Product Range
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Current listed retail prices (inclusive of GST). Contact our team via the
              application form below to discuss dealership terms.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {DEALER_PRODUCT_RANGE.map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.id}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[4/3] w-full bg-[#FAF7F2] p-4">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-contain p-4 transition-transform group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-800">
                        Model {item.model}
                      </span>
                      <span className="text-xs font-medium text-stone-500">
                        {item.segment}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-stone-900 group-hover:text-orange-700">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs text-stone-600">
                      Capacity: {item.capacity}
                    </p>
                  </div>
                  <div className="mt-4 flex items-baseline justify-between border-t border-stone-100 pt-3">
                    <div>
                      <span className="text-[11px] uppercase tracking-wide text-stone-400">
                        Listed Price
                      </span>
                      <p className="text-lg font-bold text-stone-900">{item.price}</p>
                    </div>
                    <span className="text-xs font-semibold text-orange-700">
                      View specs →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Dealer Application Form */}
      <section
        id="dealer-application"
        className="border-t border-stone-200 bg-white py-14 md:py-16"
      >
        <div className="container mx-auto px-4 md:px-8">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-stone-900 md:text-3xl">
                Dealer Application Form
              </h2>
              <p className="mt-2 text-sm text-stone-600">
                Submit your business details below. Our partnership team will review your
                city and reach out directly.
              </p>
            </div>
            <div className="mt-8 rounded-2xl border border-stone-200 bg-[#FAF7F2] p-6 md:p-8">
              <DealerApplicationForm />
            </div>
          </div>
        </div>
      </section>

      {/* 7. Final CTA */}
      <section className="bg-stone-900 py-14 text-white">
        <div className="container mx-auto px-4 text-center md:px-8">
          <h2 className="text-2xl font-bold md:text-3xl">Let&apos;s Grow Together.</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-stone-300">
            Join Parampara India&apos;s growing dealer network across India and bring
            high-efficiency wood gasifier stoves to your region.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href="#dealer-application"
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
            >
              Apply for Dealership
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-stone-700 bg-stone-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-stone-700"
            >
              <FaWhatsapp className="h-4 w-4 text-[#25D366]" />
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
