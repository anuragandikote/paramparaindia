"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import { getWhatsAppLink } from "@/common/getWhatsappLink";
import { trackCTAClick, trackWhatsappClick } from "@/lib/gtag";
import { CONTACT_EMAIL, PHONES } from "@/data/site";
import { formatInr } from "@/data/products";
import {
  YEAR_END_FEATURED_OFFERS,
  YEAR_END_OFFERS,
  YEAR_END_SALE_HEADLINE,
  YEAR_END_SALE_PRODUCT_LINE,
  YEAR_END_SALE_PROOF,
  YEAR_END_SALE_TITLE,
  YEAR_END_SALE_VALID_TILL,
  YEAR_END_SALE_WHATSAPP_MESSAGE,
  getYearEndCountdown,
  yearEndPercentOff,
  yearEndSavings,
} from "@/data/yearEndSale";

const INSTAGRAM_URL = "https://www.instagram.com/indiaparampara";
const OFFERS_ID = "year-end-offers";

const primaryPhone = PHONES[0];
const secondaryPhone = PHONES[1];

const whatsappHref = getWhatsAppLink({
  phone: primaryPhone.whatsapp,
  message: YEAR_END_SALE_WHATSAPP_MESSAGE,
});

function pad(value) {
  return String(value).padStart(2, "0");
}

function OfferRow({ offer }) {
  const sale = formatInr(offer.salePrice);
  const regular = formatInr(offer.regularPrice);
  const saved = formatInr(yearEndSavings(offer));
  const percent = yearEndPercentOff(offer);

  return (
    <li className="flex items-center justify-between gap-3 border-b border-white/10 py-3 last:border-b-0">
      <span className="sr-only">
        {offer.model}, {offer.audience}. Sale price {sale}, was {regular}. You save {saved},{" "}
        {percent}% off. Price includes GST.
      </span>
      <div aria-hidden="true" className="min-w-0">
        <p className="text-sm font-semibold text-white">
          <span className="font-mono tracking-wide">{offer.model}</span>
          <span className="ml-2 text-xs font-semibold tracking-wide text-[#ffc14d]">
            {percent}% off
          </span>
        </p>
        <p className="text-xs text-[#f6e4d4]">{offer.audience}</p>
      </div>
      <div aria-hidden="true" className="shrink-0 text-right">
        <p className="text-lg leading-none font-semibold text-[#fff1c9] tabular-nums">{sale}</p>
        <p className="mt-1 text-xs text-[#f6e4d4]">
          <s className="tabular-nums">{regular}</s>
          <span className="ml-1.5 text-[#ffc14d]">save {saved}</span>
        </p>
      </div>
    </li>
  );
}

/**
 * The homepage is statically prerendered, so a countdown computed during that
 * build stays in the HTML forever. Rendering a time there, then suppressing the
 * hydration warning, left those digits stuck (29 days from 2 Dec) while only
 * the screen-reader text moved on. The server snapshot is empty; the browser
 * fills in the live value after hydration and ticks every second.
 */
const EMPTY_COUNTDOWN = null;
let clientSnapshot = null;

function getClientCountdown() {
  const next = getYearEndCountdown();
  if (
    !clientSnapshot ||
    clientSnapshot.days !== next.days ||
    clientSnapshot.hours !== next.hours ||
    clientSnapshot.minutes !== next.minutes ||
    clientSnapshot.seconds !== next.seconds
  ) {
    clientSnapshot = next;
  }
  return clientSnapshot;
}

function subscribeCountdown(onChange) {
  const id = window.setInterval(() => {
    getClientCountdown();
    onChange();
  }, 1000);
  return () => window.clearInterval(id);
}

function getServerCountdown() {
  return EMPTY_COUNTDOWN;
}

function Countdown({ parts }) {
  const units = [
    ["Days", parts?.days],
    ["Hrs", parts?.hours],
    ["Min", parts?.minutes],
    ["Sec", parts?.seconds],
  ];

  return (
    <div className="mt-5 grid grid-cols-4 gap-2" aria-hidden="true">
      {units.map(([label, value]) => (
        <div
          key={label}
          className="rounded-2xl border border-white/15 bg-white/[0.06] px-1 py-2.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-sm"
        >
          <span className="block min-w-[2ch] font-mono text-[1.35rem] leading-none font-semibold text-white tabular-nums sm:text-3xl">
            {value == null ? "––" : pad(value)}
          </span>
          <span className="mt-1.5 block text-[0.65rem] font-medium tracking-[0.16em] text-[#f6e4d4] uppercase">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function YearEndSaleHero() {
  const parts = useSyncExternalStore(subscribeCountdown, getClientCountdown, getServerCountdown);
  const announcement = !parts
    ? ""
    : parts.totalMs <= 0
      ? "The year-end sale has ended."
      : `${parts.days} days, ${parts.hours} hours, and ${parts.minutes} minutes left until 31 December 2026, 23:59 IST.`;

  return (
    <section
      id="home-hero"
      aria-labelledby="year-end-heading"
      className="relative isolate overflow-hidden bg-[#10060a] text-[#fff8f2]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
          backgroundSize: "52px 52px",
          maskImage: "radial-gradient(ellipse at 50% 20%, black, transparent 72%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 20%, black, transparent 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="year-end-orb pointer-events-none absolute top-8 -right-16 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,92,24,0.55),transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-24 -left-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(120,210,255,0.16),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#ffc14d] to-transparent"
      />

      <div className="relative mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6 lg:px-8 lg:pt-14 lg:pb-12">
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>

        <div className="lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-x-14">
          <div>
            <p className="text-[0.7rem] font-semibold tracking-[0.22em] text-[#ffc14d] uppercase">
              Parampara India · Cast iron
            </p>
            <h1
              id="year-end-heading"
              aria-label={YEAR_END_SALE_HEADLINE}
              className="mt-3 text-[2rem] leading-[1.05] font-semibold tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.15rem]"
            >
              {YEAR_END_SALE_TITLE}
              <span className="mt-2 block text-base font-medium tracking-normal text-[#f6e4d4] sm:text-2xl">
                – {YEAR_END_SALE_VALID_TILL}
              </span>
            </h1>

            <Countdown parts={parts} />
            <p className="mt-2 text-center text-[0.7rem] font-medium tracking-wide text-[#f6e4d4] sm:text-left">
              Ends 31 Dec 2026, 23:59 IST
            </p>

            <p className="mt-5 text-base leading-snug text-white sm:text-lg">
              {YEAR_END_SALE_PRODUCT_LINE}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#f6e4d4]">
              {YEAR_END_SALE_PROOF.join(" · ")}
            </p>

            <div className="mt-5 flex flex-col gap-3">
              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackWhatsappClick(primaryPhone.whatsapp, YEAR_END_SALE_WHATSAPP_MESSAGE, {
                      source: "year_end_sale_hero",
                    })
                  }
                  className="year-end-cta inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#ffc14d] px-5 text-base font-semibold text-[#1a0b08] transition hover:bg-[#ffd27a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fff1c9]"
                >
                  <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
                  Book a Free Demo
                </a>
                <a
                  href={`tel:${primaryPhone.tel}`}
                  onClick={() =>
                    trackCTAClick("call", primaryPhone.tel, { source: "year_end_sale_hero" })
                  }
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-white/35 bg-white/[0.06] px-5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc14d]"
                >
                  <FaPhoneAlt className="h-4 w-4" aria-hidden="true" />
                  Call 80881 33619
                </a>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-x-4 sm:justify-start">
                <a
                  href={`tel:${secondaryPhone.tel}`}
                  onClick={() =>
                    trackCTAClick("call", secondaryPhone.tel, { source: "year_end_sale_hero" })
                  }
                  aria-label="Call 96115 04978"
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#ffe7b0] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc14d]"
                >
                  <FaPhoneAlt className="h-3.5 w-3.5" aria-hidden="true" />
                  96115 04978
                </a>
                <a
                  href={`#${OFFERS_ID}`}
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-[#ffc14d] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc14d]"
                >
                  See all offers
                  <span aria-hidden="true" className="ml-1">
                    ↓
                  </span>
                </a>
              </div>
            </div>

            <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#f6e4d4] sm:justify-start">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc14d]"
              >
                {CONTACT_EMAIL}
              </a>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc14d]"
              >
                @indiaparampara
              </a>
            </p>

            <div className="mt-4 hidden lg:block">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-sm font-semibold tracking-wide text-white">Featured offers</h2>
                <p className="text-xs text-[#f6e4d4]">incl. GST</p>
              </div>
              <ul>
                {YEAR_END_FEATURED_OFFERS.map((offer) => (
                  <OfferRow key={offer.model} offer={offer} />
                ))}
              </ul>
            </div>
          </div>

          <figure className="relative mt-6 lg:mt-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-8 -z-10 rounded-full bg-[radial-gradient(circle,rgba(255,110,30,0.42),transparent_68%)]"
            />
            <div className="relative aspect-square overflow-hidden rounded-[1.6rem] bg-[radial-gradient(circle_at_50%_62%,rgba(255,120,32,0.28),transparent_62%)] ring-1 ring-white/15">
              <Image
                src="/images/banner/website-banner.webp"
                alt="Parampara cast-iron smokeless wood gasifier stove with a high orange flame"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 520px"
                className="object-contain"
              />
            </div>
            <figcaption className="mt-2 text-center text-xs font-medium text-[#f6e4d4] lg:text-left">
              Smokeless wood gasifier stove
            </figcaption>
          </figure>
        </div>

        <div id={OFFERS_ID} className="mt-8 scroll-mt-24 lg:mt-12">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-base font-semibold text-white sm:text-lg">All year-end offers</h2>
            <p className="text-xs text-[#f6e4d4]">Sale prices include GST</p>
          </div>
          <ul className="mt-2 sm:grid sm:grid-cols-2 sm:gap-x-10">
            {YEAR_END_OFFERS.map((offer) => (
              <OfferRow key={offer.model} offer={offer} />
            ))}
          </ul>
        </div>
      </div>

      <div aria-hidden="true" className="h-8 bg-[#10060a]" />
    </section>
  );
}
