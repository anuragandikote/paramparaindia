import {
  Factory,
  Flame,
  Headphones,
  MapPin,
  Play,
  Truck,
  Wrench,
} from "lucide-react";
import { ADDRESS } from "@/data/site";

const strengths = [
  {
    icon: Factory,
    title: "Indian Manufacturing",
    description:
      "Designed and manufactured in Bengaluru with heavy-duty cast-iron construction.",
  },
  {
    icon: Flame,
    title: "Complete Product Range",
    description:
      "Models scaled from 3-person home kitchens (W1) up to 1,000+ meal commercial kitchens (W8).",
  },
  {
    icon: MapPin,
    title: "Physical Showroom in Bengaluru",
    description: `Visit us at ${ADDRESS.streetAddress}, ${ADDRESS.locality} to inspect build quality in person.`,
  },
  {
    icon: Play,
    title: "Live Customer Demonstrations",
    description:
      "See flame control, fuel loading, and cooking speed before you decide.",
  },
  {
    icon: Truck,
    title: "PAN India Delivery",
    description:
      "Reliable dispatch and shipping across India for both domestic and commercial orders.",
  },
  {
    icon: Headphones,
    title: "After-Sales Support",
    description:
      "Dedicated phone and WhatsApp support for operation guidance and spare parts.",
  },
  {
    icon: Wrench,
    title: "Proven Manufacturing Experience",
    description:
      "Built for real Indian cooking conditions, heavy vessels, and continuous daily shifts.",
  },
];

export default function WhyParampara() {
  return (
    <section className="bg-white py-16 md:py-20">
      <div className="container mx-auto px-4 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
            Built in Bengaluru, Trusted Across India
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 md:text-4xl">
            Why Parampara India
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 md:text-base">
            Direct from the manufacturer — combining practical engineering, live
            product demonstrations, and responsive support.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {strengths.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-stone-200 bg-stone-50/50 p-6"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-stone-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
