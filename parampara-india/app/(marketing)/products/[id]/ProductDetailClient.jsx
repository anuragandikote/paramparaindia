"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import Breadcrumbs from "@/components/common/breadcrumbNavigator";
import SavingsCalculator from "@/components/home/savingsCalculator";
import SaleProductCard from "@/components/home/saleProductCard";
import { useYearEndSaleActive } from "@/components/home/useYearEndSale";
import { getWhatsAppLink } from "@/common/getWhatsappLink";
import { trackCTAClick, trackProductView, trackWhatsappClick } from "@/lib/gtag";
import { formatInr, products } from "@/data/products";
import {
  CONTACT_EMAIL,
  LPG_SAVINGS_CLAIM,
  PHONES,
  PRIMARY_WHATSAPP_NUMBER,
  WARRANTY_AND_BLOWER_CARE,
} from "@/data/site";
import { getYearEndOffer, yearEndPercentOff, yearEndSavings } from "@/data/yearEndSale";

const STEPS = [
  {
    title: "Load wood",
    text: "Place sustainably sourced wood into the stove’s combustion chamber.",
  },
  {
    title: "Gasification",
    text: "Wood converts to combustible gas. The burn is smokeless: no smoke while you cook.",
  },
  {
    title: "Efficient cooking",
    text: "Cook meals quickly and uniformly while saving fuel costs and reducing LPG dependency.",
  },
  {
    title: "Clean ash",
    text: "Easy disposal of ash, leaving no residue or carbon deposits behind.",
  },
];

function specsFor(product) {
  const specs = [
    { label: "Cooks for", value: product.capacityLabel },
    { label: "Best for", value: product.suitableFor },
    { label: "Technology", value: "Wood gasifier" },
    { label: "Fuel", value: "Seasoned wood, briquettes, biomass" },
  ];
  if (/cast iron/i.test(product.description || "")) {
    specs.push({ label: "Build", value: "Cast iron" });
  }
  if (/600–700°C/.test(product.description || "")) {
    specs.push({ label: "Heat", value: "600–700°C" });
  }
  specs.push({ label: "Emissions", value: "Smokeless · no smoke" });
  if (product.category?.length) {
    specs.push({ label: "Kitchen", value: product.category.join(" · ") });
  }
  return specs;
}

function faqsFor(product) {
  return [
    {
      q: "What is a wood gasifier stove?",
      a: "A wood gasifier stove turns wood into clean-burning gas. Parampara stoves are smokeless: no smoke while you cook.",
    },
    {
      q: `How much can the ${product.model} save versus LPG?`,
      a: `${LPG_SAVINGS_CLAIM} for most kitchens switching from LPG, depending on usage and fuel costs.`,
    },
    {
      q: "What fuel can I use?",
      a: "Seasoned wood, briquettes, and other biomass fuels work well. For best performance, use dry, low-moisture fuel.",
    },
    {
      q: "Is a free demo available?",
      a: "Yes. We provide installation guidance and a free demo across India. Share your location and kitchen size to book one.",
    },
    {
      q: "What does the warranty cover?",
      a: WARRANTY_AND_BLOWER_CARE,
    },
  ];
}

function demoMessage(model, onSale) {
  const intro = `Hi Parampara India, I want to book a free demo of the ${model} smokeless wood gasifier stove.`;
  if (!onSale) return intro;
  return `${intro} I saw your Year-End Sale, valid till 31 December 2026.`;
}

function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${className} ${show ? "product-rise" : ""}`}
      style={show ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

export default function ProductDetailClient({ product }) {
  const saleActive = useYearEndSaleActive();
  const offer = saleActive ? getYearEndOffer(product.model) : null;
  const onSale = Boolean(offer);
  const price = onSale ? offer.salePrice : product.price;
  const regular = onSale ? offer.regularPrice : product.price;
  const message = demoMessage(product.model, onSale);
  const whatsappHref = getWhatsAppLink({ phone: PRIMARY_WHATSAPP_NUMBER, message });
  const callHref = `tel:${PHONES[0].tel}`;

  const slides = [
    product.image
      ? { id: "photo", type: "image", src: product.image }
      : { id: "photo", type: "empty" },
    ...(product.ytShorts ? [{ id: "video", type: "video", videoId: product.ytShorts }] : []),
  ];
  const scrollerRef = useRef(null);
  const [slide, setSlide] = useState(0);
  const [playVideo, setPlayVideo] = useState(false);

  useEffect(() => {
    trackProductView(product, "Product Detail Page");
  }, [product]);

  const goTo = (index) => {
    const el = scrollerRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: index * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };

  const onGalleryScroll = (event) => {
    const el = event.currentTarget;
    const next = Math.round(el.scrollLeft / Math.max(el.clientWidth, 1));
    setSlide(next);
  };

  const related = products.filter((item) => item.id !== product.id);
  const specs = specsFor(product);
  const faqs = faqsFor(product);
  const badges = [
    "Smokeless",
    LPG_SAVINGS_CLAIM,
    "ISO Certified Company",
    "1-year warranty",
    "Free demo",
  ];

  return (
    <article className="bg-[#10060a] pb-28 text-[#fff8f2] md:pb-16">
      <div className="mx-auto max-w-6xl px-4 pt-4 md:px-8 md:pt-8">
        <div className="[&_a]:text-[#ffc14d] [&_ol]:text-[#f6e4d4] [&_span]:text-[#f6e4d4]">
          <Breadcrumbs />
        </div>

        <div className="mt-4 grid items-start gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
          <div>
            <div className="relative aspect-square overflow-hidden rounded-[1.6rem] bg-[radial-gradient(circle_at_50%_58%,rgba(255,120,32,0.4),transparent_62%),linear-gradient(180deg,#3a140e,#12070a)] ring-1 ring-white/15">
              <div
                aria-hidden="true"
                className="year-end-orb pointer-events-none absolute inset-10 rounded-full bg-[radial-gradient(circle,rgba(255,120,32,0.45),transparent_68%)]"
              />
              <div
                ref={scrollerRef}
                onScroll={onGalleryScroll}
                className="scrollbar-hide absolute inset-3 z-10 flex snap-x snap-mandatory overflow-x-auto"
              >
                {slides.map((item) => (
                  <div key={item.id} className="relative h-full min-w-full shrink-0 snap-center">
                    {item.type === "image" && (
                      <Image
                        src={item.src}
                        alt={`${product.model} smokeless wood gasifier stove`}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 560px"
                        className="object-contain"
                      />
                    )}
                    {item.type === "empty" && (
                      <div className="flex h-full items-center justify-center font-mono text-4xl text-[#ffc14d]">
                        {product.model}
                      </div>
                    )}
                    {item.type === "video" &&
                      (playVideo ? (
                        <iframe
                          title={`${product.name} demonstration`}
                          src={`https://www.youtube.com/embed/${item.videoId}?autoplay=1`}
                          className="h-full w-full rounded-2xl"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPlayVideo(true)}
                          className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl border border-white/15 bg-black/35 text-white"
                        >
                          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ffc14d] text-lg text-[#1a0b08]">
                            ▶
                          </span>
                          Watch the {product.model} demo
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            </div>

            {slides.length > 1 && (
              <div className="mt-3 flex items-center justify-center gap-3">
                <div className="flex gap-2" role="tablist" aria-label="Gallery">
                  {slides.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={slide === index}
                      aria-label={item.type === "video" ? "Demo video" : "Stove photo"}
                      onClick={() => goTo(index)}
                      className={`h-2.5 rounded-full transition-[width] ${
                        slide === index ? "w-6 bg-[#ffc14d]" : "w-2.5 bg-white/35"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  {slides.map((item, index) => (
                    <button
                      key={`${item.id}-thumb`}
                      type="button"
                      onClick={() => goTo(index)}
                      className={`rounded-lg px-2 py-1 text-xs font-semibold ${
                        slide === index
                          ? "bg-[#ffc14d] text-[#1a0b08]"
                          : "border border-white/20 text-[#f6e4d4]"
                      }`}
                    >
                      {item.type === "video" ? "Video" : "Photo"}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="product-rise">
            <p className="text-[0.7rem] font-semibold tracking-[0.22em] text-[#ffc14d] uppercase">
              Parampara India
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white md:text-5xl">
              {product.model}
            </h1>
            <p className="mt-2 text-base text-[#f6e4d4]">
              {product.suitableFor}
              {product.capacityLabel ? ` · ${product.capacityLabel}` : ""}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#fff8f2]">
              {product.description}
            </p>

            {onSale && (
              <p className="mt-4 w-fit rounded-full border border-[#ffc14d]/40 bg-[#ffc14d]/10 px-3 py-1 text-xs font-semibold text-[#ffe7b0]">
                Year-End Sale · till 31 Dec
              </p>
            )}

            <p className="mt-4 flex flex-wrap items-end gap-x-3 gap-y-1">
              <span className="text-4xl font-semibold tracking-tight text-[#fff1c9] tabular-nums">
                {formatInr(price)}
              </span>
              {onSale && (
                <s className="mb-1 text-lg text-[#f6e4d4] tabular-nums">{formatInr(regular)}</s>
              )}
              <span className="mb-1 text-sm text-[#f6e4d4]">incl. GST</span>
            </p>
            {onSale && (
              <p className="mt-2 w-fit rounded-full border border-[#ffc14d]/35 bg-[#ffc14d]/10 px-2.5 py-1 text-xs font-semibold text-[#ffd98a]">
                Save {formatInr(yearEndSavings(offer))} · -{yearEndPercentOff(offer)}%
              </p>
            )}

            <ul className="mt-4 flex flex-wrap gap-2">
              {badges.map((badge) => (
                <li
                  key={badge}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#fff1c9]"
                >
                  {badge}
                </li>
              ))}
            </ul>

            <div className="mt-6 hidden gap-3 md:flex">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackWhatsappClick(PRIMARY_WHATSAPP_NUMBER, message, {
                    source: "product_detail_page",
                    product_id: product.id,
                    product_name: product.name,
                  })
                }
                className="year-end-cta inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#ffc14d] px-5 text-sm font-semibold text-[#1a0b08]"
              >
                <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
                Book Free Demo
              </a>
              <a
                href={callHref}
                onClick={() =>
                  trackCTAClick("call", PHONES[0].tel, { source: "product_detail_page" })
                }
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/30 px-5 text-sm font-semibold text-white"
              >
                <FaPhoneAlt className="h-4 w-4" aria-hidden="true" />
                Call
              </a>
            </div>
          </div>
        </div>

        <Reveal className="mt-12">
          <h2 className="text-2xl font-semibold text-white">Specifications</h2>
          <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="rounded-2xl border border-white/12 bg-white/[0.04] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
              >
                <dt className="text-[11px] tracking-wide text-[#f6e4d4] uppercase">{spec.label}</dt>
                <dd className="mt-1 text-sm font-semibold text-white">{spec.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-[#f6e4d4]">{WARRANTY_AND_BLOWER_CARE}</p>
        </Reveal>

        <Reveal className="mt-12">
          <h2 className="text-2xl font-semibold text-white">How it works</h2>
          <p className="mt-2 max-w-2xl text-sm text-[#f6e4d4]">
            Wood gasification, smokeless. No smoke in the kitchen.
          </p>
          <ol className="scrollbar-hide mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:overflow-visible">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="w-[78%] shrink-0 snap-center rounded-2xl border border-white/12 bg-white/[0.04] p-4 md:w-auto"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <span className="font-mono text-sm text-[#ffc14d]">0{index + 1}</span>
                <h3 className="mt-2 font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#f6e4d4]">{step.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="mt-12">
          <h2 className="text-2xl font-semibold text-white">Fuel savings</h2>
          <p className="mt-2 text-sm text-[#f6e4d4]">{LPG_SAVINGS_CLAIM} versus LPG.</p>
          <div className="mt-4 overflow-hidden rounded-3xl bg-white text-gray-900">
            <SavingsCalculator
              sectionId="product-savings"
              title={`Savings with the ${product.model}`}
              subtitle="Monthly savings compared to LPG usage"
              model={product.model}
            />
          </div>
        </Reveal>

        <Reveal className="mt-12">
          <h2 className="text-2xl font-semibold text-white">Questions</h2>
          <div className="mt-4 grid gap-3">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-white/12 bg-white/[0.04] p-4"
              >
                <summary className="cursor-pointer list-none text-base font-semibold text-white">
                  {item.q}
                  <span className="float-right text-[#ffc14d] group-open:rotate-180">▾</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#f6e4d4]">{item.a}</p>
              </details>
            ))}
          </div>
        </Reveal>

        <Reveal className="mt-12">
          <h2 className="text-2xl font-semibold text-white">Other models</h2>
          <div className="scrollbar-hide mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-3">
            {related.map((item, index) => (
              <div key={item.id} className="w-[84%] shrink-0 snap-center md:w-auto">
                <SaleProductCard product={item} saleActive={saleActive} listIndex={index} />
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal className="mt-12 rounded-3xl border border-white/12 bg-white/[0.04] p-5">
          <h2 className="text-xl font-semibold text-white">Talk to Parampara India</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#f6e4d4]">
            {PHONES.map((phone) => (
              <li key={phone.tel}>
                <a className="underline-offset-4 hover:underline" href={`tel:${phone.tel}`}>
                  {phone.display}
                </a>
              </li>
            ))}
            <li>
              <a className="underline-offset-4 hover:underline" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </li>
            <li>
              <a
                className="underline-offset-4 hover:underline"
                href="https://www.instagram.com/indiaparampara"
                target="_blank"
                rel="noopener noreferrer"
              >
                @indiaparampara
              </a>
            </li>
          </ul>
          <Link
            href="/products"
            className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#ffc14d]"
          >
            All models
          </Link>
        </Reveal>
      </div>

      <div
        data-sticky-cta=""
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#10060a]/92 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        <div className="mx-auto flex max-w-lg gap-2">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackWhatsappClick(PRIMARY_WHATSAPP_NUMBER, message, {
                source: "product_detail_sticky",
                product_id: product.id,
              })
            }
            className="year-end-cta inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#ffc14d] px-4 text-sm font-semibold text-[#1a0b08]"
          >
            <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
            Book Free Demo
          </a>
          <a
            href={callHref}
            onClick={() =>
              trackCTAClick("call", PHONES[0].tel, { source: "product_detail_sticky" })
            }
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/30 px-4 text-sm font-semibold text-white"
          >
            <FaPhoneAlt className="h-4 w-4" aria-hidden="true" />
            Call
          </a>
        </div>
      </div>
    </article>
  );
}
