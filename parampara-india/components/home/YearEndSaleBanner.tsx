"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { ArrowRight, Clock } from "lucide-react";
import { getWhatsAppLink } from "@/common/getWhatsappLink";
import { isYearEndOfferActive, YEAR_END_OFFER } from "@/data/site";
import { trackWhatsappClick } from "@/lib/analytics";

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
};

function calculateTimeLeft(): TimeLeft {
  const diff = Date.parse(YEAR_END_OFFER.endsAt) - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, expired: false };
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function formatInr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function YearEndSaleBanner() {
  const [active, setActive] = useState(() => isYearEndOfferActive());
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const sync = () => {
      const next = calculateTimeLeft();
      setTimeLeft(next);
      if (next.expired) setActive(false);
    };
    sync();
    const timer = window.setInterval(sync, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!active) return null;

  const whatsappHref = getWhatsAppLink({
    message: YEAR_END_OFFER.whatsappMessage,
  });

  return (
    <section
      aria-labelledby="year-end-sale-heading"
      className="border-b border-amber-500/20 bg-[#120D0A] text-stone-100"
    >
      <div className="container mx-auto px-4 py-8 md:px-8 md:py-10">
        {/* Top Urgency & Countdown Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-stone-800 pb-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <Clock className="h-3.5 w-3.5" />
              <span>{YEAR_END_OFFER.label} · {YEAR_END_OFFER.validTill}</span>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <h2
                id="year-end-sale-heading"
                className="text-2xl font-bold tracking-tight text-white md:text-3xl"
              >
                {YEAR_END_OFFER.headline}
              </h2>
              <span className="text-xs font-medium text-stone-400">
                {YEAR_END_OFFER.subtext}
              </span>
            </div>
          </div>

          {/* Live Countdown Timer */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              {[
                { label: "Days", value: timeLeft ? pad2(timeLeft.days) : "--" },
                { label: "Hrs", value: timeLeft ? pad2(timeLeft.hours) : "--" },
                { label: "Min", value: timeLeft ? pad2(timeLeft.minutes) : "--" },
                { label: "Sec", value: timeLeft ? pad2(timeLeft.seconds) : "--" },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="flex min-w-[58px] flex-col items-center rounded-lg border border-stone-800 bg-stone-900/90 px-3 py-2"
                >
                  <span className="font-mono text-xl font-bold tabular-nums text-amber-400 md:text-2xl">
                    {unit.value}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsappClick({ location: "year_end_banner" })}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
            >
              <FaWhatsapp className="h-4 w-4" />
              Claim Offer on WhatsApp
            </a>
          </div>
        </div>

        {/* 2-Column Offers Grid */}
        <div className="mt-6 grid gap-x-10 gap-y-1 sm:grid-cols-2">
          {YEAR_END_OFFER.items.map((item) => (
            <div
              key={item.model}
              className="flex items-center justify-between border-b border-stone-800/80 py-3.5"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="text-base font-bold text-white">{item.model}</span>
                  <span className="text-xs font-semibold text-amber-400">
                    {item.discountLabel}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-stone-400">{item.segment}</p>
              </div>

              <div className="text-right">
                <p className="font-mono text-lg font-bold text-white">
                  {formatInr(item.salePrice)}
                </p>
                <p className="mt-0.5 text-xs">
                  <span className="text-stone-500 line-through">
                    {formatInr(item.originalPrice)}
                  </span>{" "}
                  <span className="font-medium text-amber-400">
                    save {formatInr(item.savings)}
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-400">
          <p>
            Limited-time year-end pricing valid through 31 December 2026 on confirmed WhatsApp, phone, and showroom orders.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 font-semibold text-amber-400 hover:text-amber-300"
          >
            Compare stove capacities
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
