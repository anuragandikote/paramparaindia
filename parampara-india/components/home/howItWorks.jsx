import ProductVideoDemo from "@/components/shared/ProductVideoDemo";

const steps = [
  {
    step: "01",
    title: "Fuel Loading",
    description:
      "Load dry, seasoned wood pieces or suitable agricultural biomass into the cast-iron combustion chamber.",
  },
  {
    step: "02",
    title: "Air-Assisted Combustion",
    description:
      "The electric forced-air blower supplies controlled primary and secondary air for steady burning.",
  },
  {
    step: "03",
    title: "Gasification",
    description:
      "Controlled airflow converts solid wood into combustible wood gas, minimizing unburnt smoke.",
  },
  {
    step: "04",
    title: "Heat Generation",
    description:
      "Wood gas mixes with secondary air and burns cleanly, generating 600–700°C concentrated heat.",
  },
  {
    step: "05",
    title: "Cooking",
    description:
      "Consistent high-temperature flame cooks bulk or domestic meals efficiently with simple ash disposal afterward.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-16 md:py-20">
      <div className="container mx-auto px-4 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
            Forced-Air Wood Gasification
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 md:text-4xl">
            How Parampara Wood Gasifier Stoves Work
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 md:text-base">
            Designed for efficient biomass consumption, high cooking temperatures, and
            reduced smoke under proper operating conditions.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            {steps.map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-4 rounded-xl border border-stone-200 bg-stone-50/70 p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stone-900 text-sm font-bold text-white">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-base font-bold text-stone-900">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5">
            <ProductVideoDemo
              title="Parampara Wood Gasifier Stove Demonstration"
              videoSrc="/videos/all-in-one-english.mp4"
              posterImage="/images/banner/website-banner.webp"
              caption="Actual Parampara Wood Gasifier Stove demonstration."
            />
          </div>
        </div>
      </div>
    </section>
  );
}
