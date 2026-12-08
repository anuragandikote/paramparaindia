"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { getWhatsAppLink } from "@/common/getWhatsappLink";
import { formatInr, products } from "@/data/products";
import { trackCalculatorComplete, trackWhatsappClick } from "@/lib/analytics";

export default function SavingsCalculator({
  sectionId = "savings-calculator",
  title = "Fuel Savings & Payback Calculator",
  subtitle = "Estimate your monthly savings and payback period based on your current cooking fuel spend and operating conditions.",
  defaultModel = "W4",
}) {
  const [monthlyLpgSpend, setMonthlyLpgSpend] = useState(25000);
  const [monthlyBiomassSpend, setMonthlyBiomassSpend] = useState(5000);
  const [cookingHoursPerDay, setCookingHoursPerDay] = useState(6);
  const [blowerElectricitySpend, setBlowerElectricitySpend] = useState(300);
  const [shiftPercentage, setShiftPercentage] = useState(60);
  const [selectedModel, setSelectedModel] = useState(defaultModel);
  const [hasTracked, setHasTracked] = useState(false);

  const selectedProduct =
    products.find((p) => p.model === selectedModel) || products[0];

  const results = useMemo(() => {
    const lpg = Math.max(0, Number(monthlyLpgSpend) || 0);
    const biomass = Math.max(0, Number(monthlyBiomassSpend) || 0);
    const electricity = Math.max(0, Number(blowerElectricitySpend) || 0);
    const shift = Math.min(100, Math.max(0, Number(shiftPercentage) || 0)) / 100;
    const hoursFactor = Math.max(1, Number(cookingHoursPerDay) || 1) / 6;

    // Shifted LPG spend is replaced by biomass cost (conservatively estimated at 35% of equivalent LPG cost
    // unless user already spends on biomass, adjusted for cooking hours) + blower electricity.
    const lpgDisplaced = lpg * shift;
    const estimatedReplacementBiomass = Math.round(
      lpgDisplaced * 0.35 + biomass * (0.15 * hoursFactor)
    );
    const netMonthlySavings = Math.max(
      0,
      Math.round(lpgDisplaced - estimatedReplacementBiomass - electricity)
    );
    const annualSavings = netMonthlySavings * 12;
    const investment = selectedProduct.price;
    const paybackMonths =
      netMonthlySavings > 0
        ? Math.max(1, Math.round((investment / netMonthlySavings) * 10) / 10)
        : null;

    return {
      netMonthlySavings,
      annualSavings,
      investment,
      paybackMonths,
    };
  }, [
    monthlyLpgSpend,
    monthlyBiomassSpend,
    cookingHoursPerDay,
    blowerElectricitySpend,
    shiftPercentage,
    selectedProduct.price,
  ]);

  const recordCompletion = () => {
    if (!hasTracked) {
      setHasTracked(true);
    }
    trackCalculatorComplete({
      monthly_lpg_spend: Number(monthlyLpgSpend) || 0,
      estimated_monthly_savings: results.netMonthlySavings,
      estimated_payback_months: results.paybackMonths,
      customer_segment: selectedProduct.segment,
    });
  };

  const whatsappHref = getWhatsAppLink({
    page: "savings",
    model: selectedProduct.model,
    monthlyCost: Number(monthlyLpgSpend) || 0,
    savings: results.netMonthlySavings,
  });

  return (
    <section id={sectionId} className="border-y border-stone-200 bg-stone-50 py-16 md:py-20">
      <div className="container mx-auto px-4 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
            Interactive Fuel Estimator
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 md:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 md:text-base">
            {subtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Inputs */}
          <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`${sectionId}-lpg`}
                  className="block text-sm font-medium text-stone-800"
                >
                  Monthly LPG Expenditure (₹)
                </label>
                <input
                  id={`${sectionId}-lpg`}
                  type="number"
                  min={0}
                  value={monthlyLpgSpend}
                  onChange={(e) => setMonthlyLpgSpend(Number(e.target.value))}
                  onBlur={recordCompletion}
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-base font-semibold text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600"
                />
              </div>

              <div>
                <label
                  htmlFor={`${sectionId}-biomass`}
                  className="block text-sm font-medium text-stone-800"
                >
                  Monthly Wood / Biomass Expenditure (₹)
                </label>
                <input
                  id={`${sectionId}-biomass`}
                  type="number"
                  min={0}
                  value={monthlyBiomassSpend}
                  onChange={(e) => setMonthlyBiomassSpend(Number(e.target.value))}
                  onBlur={recordCompletion}
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-base font-semibold text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600"
                />
              </div>

              <div>
                <label
                  htmlFor={`${sectionId}-hours`}
                  className="block text-sm font-medium text-stone-800"
                >
                  Cooking Hours per Day
                </label>
                <input
                  id={`${sectionId}-hours`}
                  type="number"
                  min={1}
                  max={24}
                  value={cookingHoursPerDay}
                  onChange={(e) => setCookingHoursPerDay(Number(e.target.value))}
                  onBlur={recordCompletion}
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-base font-semibold text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600"
                />
              </div>

              <div>
                <label
                  htmlFor={`${sectionId}-electricity`}
                  className="block text-sm font-medium text-stone-800"
                >
                  Blower Electricity Expenditure (₹/month)
                </label>
                <input
                  id={`${sectionId}-electricity`}
                  type="number"
                  min={0}
                  value={blowerElectricitySpend}
                  onChange={(e) => setBlowerElectricitySpend(Number(e.target.value))}
                  onBlur={recordCompletion}
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-base font-semibold text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor={`${sectionId}-shift`}
                    className="text-sm font-medium text-stone-800"
                  >
                    Estimated Cooking Shifted to Gasifier
                  </label>
                  <span className="text-sm font-bold text-orange-700">
                    {shiftPercentage}%
                  </span>
                </div>
                <input
                  id={`${sectionId}-shift`}
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={shiftPercentage}
                  onChange={(e) => setShiftPercentage(Number(e.target.value))}
                  onMouseUp={recordCompletion}
                  onTouchEnd={recordCompletion}
                  className="mt-2 w-full accent-orange-700"
                />
                <div className="mt-1 flex justify-between text-xs text-stone-500">
                  <span>10%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor={`${sectionId}-model`}
                  className="block text-sm font-medium text-stone-800"
                >
                  Stove Model for Investment Estimate
                </label>
                <select
                  id={`${sectionId}-model`}
                  value={selectedProduct.model}
                  onChange={(e) => {
                    setSelectedModel(e.target.value);
                    recordCompletion();
                  }}
                  className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.model}>
                      {p.name} ({p.capacityLabel}) — {formatInr(p.price)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Outputs */}
          <div className="rounded-xl border border-stone-800 bg-stone-900 p-6 text-white shadow-sm lg:col-span-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-400">
              Estimated Financial Impact
            </h3>

            <dl className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-stone-800/80 p-4">
                <dt className="text-xs text-stone-400">Est. Monthly Savings</dt>
                <dd className="mt-1 text-2xl font-bold text-emerald-400">
                  {formatInr(results.netMonthlySavings)}
                </dd>
              </div>

              <div className="rounded-lg bg-stone-800/80 p-4">
                <dt className="text-xs text-stone-400">Est. Annual Savings</dt>
                <dd className="mt-1 text-2xl font-bold text-white">
                  {formatInr(results.annualSavings)}
                </dd>
              </div>

              <div className="rounded-lg bg-stone-800/80 p-4">
                <dt className="text-xs text-stone-400">
                  Est. Investment ({selectedProduct.model})
                </dt>
                <dd className="mt-1 text-xl font-bold text-white">
                  {formatInr(results.investment)}
                </dd>
              </div>

              <div className="rounded-lg bg-stone-800/80 p-4">
                <dt className="text-xs text-stone-400">Est. Payback Period</dt>
                <dd className="mt-1 text-xl font-bold text-orange-400">
                  {results.paybackMonths ? `${results.paybackMonths} months` : "N/A"}
                </dd>
              </div>
            </dl>

            <p className="mt-5 text-xs leading-relaxed text-stone-400">
              Disclaimer: These figures are indicative estimates based on your inputs.
              Actual savings and payback depend on local wood/biomass rates, fuel moisture,
              menu mix, cooking duration, and operating practices.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  recordCompletion();
                  trackWhatsappClick({
                    location: "savings_calculator",
                    product_id: selectedProduct.id,
                    customer_segment: selectedProduct.segment,
                  });
                }}
                className="inline-flex flex-1 items-center justify-center rounded-lg bg-orange-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
              >
                Discuss Exact Savings on WhatsApp
              </a>
              <Link
                href="/commercial"
                onClick={recordCompletion}
                className="inline-flex items-center justify-center rounded-lg border border-stone-700 px-4 py-3 text-sm font-semibold text-stone-200 transition-colors hover:bg-stone-800"
              >
                Request Demo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
