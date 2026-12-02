"use client";

import Link from "next/link";
import Image from "next/image";
import { FaWhatsapp } from "react-icons/fa";
import { getWhatsAppLink } from "@/common/getWhatsappLink";
import { trackProductClick, trackWhatsappClick } from "@/lib/gtag";
import { formatInr } from "@/data/products";
import { LPG_SAVINGS_CLAIM, PRIMARY_WHATSAPP_NUMBER } from "@/data/site";
import { getYearEndOffer, yearEndPercentOff, yearEndSavings } from "@/data/yearEndSale";

const USE_LABEL = {
  W1: "Family cooking",
  W1A: "Family cooking",
  W2: "Hotels & catering",
  W3: "Hotels & catering",
  W4: "Commercial kitchens",
  W6: "Commercial kitchens",
  W8: "Industrial kitchens",
};

function demoMessage(model, saleActive) {
  const intro = `Hi Parampara India, I want to book a free demo of the ${model} smokeless wood gasifier stove.`;
  if (!saleActive) return intro;
  return `${intro} I saw your Year-End Sale, valid till 31 December 2026.`;
}

function StovePlaceholder({ model }) {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_78%,rgba(255,96,24,0.5),transparent_58%),linear-gradient(180deg,#3a140c,#10060a)]">
      <svg
        viewBox="0 0 120 80"
        aria-hidden="true"
        className="absolute inset-x-10 bottom-2 top-6 h-auto w-auto text-[#ffb067]"
        fill="none"
      >
        <path d="M48 18c2 6 6 8 6 14a6 6 0 1 1-12 0c0-6 4-8 6-14z" fill="#ffb067" opacity="0.9" />
        <rect x="28" y="34" width="64" height="34" rx="6" stroke="currentColor" strokeWidth="2" />
        <path d="M24 68h72" stroke="currentColor" strokeWidth="2" />
      </svg>
      <span className="absolute top-3 left-3 font-mono text-sm tracking-[0.2em] text-[#ffc14d]">
        {model}
      </span>
    </div>
  );
}

export default function SaleProductCard({ product, saleActive, priority = false, listIndex = 0 }) {
  const offer = saleActive ? getYearEndOffer(product.model) : null;
  const onSale = Boolean(offer);
  const salePrice = onSale ? offer.salePrice : product.price;
  const regularPrice = onSale ? offer.regularPrice : product.price;
  const useLabel = USE_LABEL[product.model] ?? product.suitableFor;
  const spec = product.capacityLabel ? `${useLabel} · ${product.capacityLabel}` : useLabel;
  const message = demoMessage(product.model, onSale);
  const whatsappHref = getWhatsAppLink({
    phone: PRIMARY_WHATSAPP_NUMBER,
    message,
  });
  const detailsHref = product.hasPage === false ? "/contact" : `/products/${product.id}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-white/12 bg-[#16090d]/90 text-[#fff8f2] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_16px_40px_rgba(0,0,0,0.28)] transition duration-300 hover:-translate-y-1 hover:border-[#ffc14d]/55 hover:shadow-[0_18px_46px_rgba(255,90,20,0.18)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative h-40 shrink-0 overflow-hidden">
        {product.image ? (
          <Image
            src={product.image}
            alt={`${product.model} smokeless wood gasifier stove`}
            fill
            priority={priority}
            sizes="(max-width: 768px) 84vw, (max-width: 1280px) 46vw, 30vw"
            className="object-cover object-[70%_46%] transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <StovePlaceholder model={product.model} />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#16090d] via-[#16090d]/10 to-transparent"
        />
        {onSale && (
          <p className="absolute top-3 left-3 rounded-full border border-[#ffc14d]/40 bg-black/50 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#ffe7b0] backdrop-blur-sm">
            Year-End Sale · till 31 Dec
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col px-3.5 pt-3 pb-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-mono text-xl font-semibold tracking-wide text-white">
            {product.model}
          </h3>
          {onSale && (
            <p className="shrink-0 rounded-full border border-[#ffc14d]/35 bg-[#ffc14d]/10 px-2 py-1 text-[11px] font-semibold text-[#ffd98a]">
              Save {formatInr(yearEndSavings(offer))} · -{yearEndPercentOff(offer)}%
            </p>
          )}
        </div>
        <p className="mt-1 text-sm text-[#f6e4d4]">{spec}</p>

        <p className="mt-3 flex flex-wrap items-end gap-x-2 gap-y-0.5">
          <span className="text-[1.65rem] leading-none font-semibold tracking-tight text-[#fff1c9] tabular-nums">
            {formatInr(salePrice)}
          </span>
          {onSale && (
            <s className="mb-0.5 text-sm text-[#f6e4d4] tabular-nums">
              {formatInr(regularPrice)}
            </s>
          )}
          <span className="mb-0.5 text-xs font-medium text-[#f6e4d4]">incl. GST</span>
        </p>
        <p className="sr-only">
          {onSale
            ? `${product.model}, ${spec}. Sale price ${formatInr(salePrice)}, was ${formatInr(regularPrice)}, including GST. Save ${formatInr(yearEndSavings(offer))}.`
            : `${product.model}, ${spec}. Price ${formatInr(salePrice)}, including GST.`}
        </p>

        <p className="mt-2 text-xs leading-relaxed text-[#ffe7b0]">
          Smokeless · {LPG_SAVINGS_CLAIM.replace("Up to", "up to")}
        </p>

        <div className="mt-3 flex flex-col gap-2">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackWhatsappClick(PRIMARY_WHATSAPP_NUMBER, message, {
                source: "homepage_product_card",
                product_id: product.id ?? product.model,
                product_name: product.name ?? product.model,
              })
            }
            className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-[#ffc14d] px-3 text-sm font-semibold text-[#1a0b08] transition hover:bg-[#ffd27a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fff1c9]"
          >
            <FaWhatsapp className="h-4 w-4 shrink-0" aria-hidden="true" />
            Book Free Demo
          </a>
          <Link
            href={detailsHref}
            onClick={() => trackProductClick(product, "Homepage", listIndex)}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/30 bg-white/[0.04] px-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc14d]"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
