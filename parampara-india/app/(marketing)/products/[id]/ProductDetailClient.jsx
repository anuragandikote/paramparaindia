"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { CheckCircle2, Phone, ShieldCheck, Truck } from "lucide-react";
import Breadcrumbs from "@/components/common/breadcrumbNavigator";
import ProductCard from "@/components/common/productCard";
import ProductVideoDemo from "@/components/shared/ProductVideoDemo";
import SavingsCalculator from "@/components/home/savingsCalculator";
import { getProductWhatsAppLink } from "@/common/getWhatsappLink";
import { faqs } from "@/data/faqs";
import { PHONES } from "@/data/site";

export default function ProductDetailClient({ product, relatedProducts = [] }) {
  const [selectedImage, setSelectedImage] = useState(product.gallery?.[0] || product.image);

  const buyWhatsappHref = getProductWhatsAppLink(product, "purchase");
  const availabilityWhatsappHref = getProductWhatsAppLink(product, "availability");
  const quoteWhatsappHref = getProductWhatsAppLink(product, "quote");
  const primaryPhone = PHONES[0];

  return (
    <section className="bg-[#FAF7F2] pb-24 pt-8 md:py-14">
      <div className="container mx-auto px-4 md:px-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Products", href: "/products" },
            { label: product.name, href: `/products/${product.id}` },
          ]}
        />

        {/* Top Fold: Gallery + Enquiry/Purchase Panel */}
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          {/* Left: Gallery & Video */}
          <div className="space-y-6 lg:col-span-6">
            <ProductVideoDemo
              title={`${product.name} Demonstration`}
              ytVideoId={product.ytShorts}
              videoSrc={product.video}
              posterImage={product.image}
              caption={`Product demonstration for ${product.name}`}
            />
          </div>

          {/* Right: Title, Price, Specs, CTAs */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-stone-200 bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-orange-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-orange-800">
                  Model {product.model}
                </span>
                <span className="rounded-md bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700">
                  {product.availabilityLabel}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-bold text-stone-900 md:text-4xl">
                {product.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <p className="text-2xl font-bold text-stone-900">
                  {product.priceLabel}
                </p>
                {product.discountLabel && product.originalPrice > product.price && (
                  <div className="flex items-center gap-2">
                    <span className="text-base text-stone-400 line-through">
                      ₹{product.originalPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                      Year-End Sale: {product.discountLabel} · Save ₹{product.offerSavings.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-stone-600 md:text-base">
                {product.description}
              </p>

              {/* Key Highlights */}
              <dl className="mt-6 grid grid-cols-2 gap-3 rounded-xl bg-stone-50 p-4 text-sm">
                <div>
                  <dt className="text-xs text-stone-500">Cooking Capacity</dt>
                  <dd className="mt-0.5 font-semibold text-stone-900">{product.capacityLabel}</dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Suitable For</dt>
                  <dd className="mt-0.5 font-semibold text-stone-900">{product.suitableFor}</dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Build Material</dt>
                  <dd className="mt-0.5 font-semibold text-stone-900">{product.specs.material}</dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Operating Temperature</dt>
                  <dd className="mt-0.5 font-semibold text-stone-900">{product.specs.temperature}</dd>
                </div>
              </dl>

              {/* Primary CTAs */}
              <div className="mt-6 space-y-3">
                {product.purchasableOnline ? (
                  <>
                    <a
                      href={buyWhatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
                    >
                      <FaWhatsapp className="h-5 w-5" />
                      Buy on WhatsApp
                    </a>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Link
                        href={`/contact?model=${product.model}`}
                        className="inline-flex items-center justify-center rounded-lg bg-orange-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-800"
                      >
                        Enquire Now
                      </Link>
                      <a
                        href={availabilityWhatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-900 transition-colors hover:bg-stone-50"
                      >
                        Check Availability
                      </a>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Link
                        href={`/commercial?model=${product.model}`}
                        className="inline-flex items-center justify-center rounded-lg bg-orange-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800"
                      >
                        Request a Quote
                      </Link>
                      <Link
                        href={`/commercial?model=${product.model}&intent=demo`}
                        className="inline-flex items-center justify-center rounded-lg bg-stone-900 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-stone-800"
                      >
                        Book a Free Demonstration
                      </Link>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <a
                        href={quoteWhatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
                      >
                        <FaWhatsapp className="h-4 w-4" />
                        WhatsApp Enquiry
                      </a>
                      <a
                        href={`tel:${primaryPhone.tel}`}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-900 transition-colors hover:bg-stone-50"
                      >
                        <Phone className="h-4 w-4" />
                        Speak to a Sales Expert
                      </a>
                    </div>
                  </>
                )}
              </div>

              {/* Technical Specifications Table */}
              <div className="mt-8 border-t border-stone-200 pt-6">
                <h2 className="text-base font-bold text-stone-900">Technical Specifications</h2>
                <dl className="mt-3 divide-y divide-stone-100 text-sm">
                  <div className="grid grid-cols-3 gap-2 py-2.5">
                    <dt className="text-stone-500">Technology</dt>
                    <dd className="col-span-2 font-medium text-stone-900">{product.specs.technology}</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-2.5">
                    <dt className="text-stone-500">Dimensions</dt>
                    <dd className="col-span-2 font-medium text-stone-900">{product.specs.dimensions}</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-2.5">
                    <dt className="text-stone-500">Fuel Requirements</dt>
                    <dd className="col-span-2 font-medium text-stone-900">{product.specs.fuel}</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-2.5">
                    <dt className="text-stone-500">Blower Specs</dt>
                    <dd className="col-span-2 font-medium text-stone-900">{product.specs.blower}</dd>
                  </div>
                </dl>
              </div>

              {/* Package Contents */}
              <div className="mt-6 border-t border-stone-200 pt-6">
                <h2 className="text-base font-bold text-stone-900">Package Contents</h2>
                <ul className="mt-3 space-y-2 text-sm text-stone-700">
                  {product.specs.packageContents.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Warranty & Delivery */}
              <div className="mt-6 space-y-3 border-t border-stone-200 pt-6">
                <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-stone-800">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <div>
                    <strong className="block text-stone-900">Warranty &amp; Blower Care</strong>
                    {product.specs.warranty}
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg border border-stone-200 bg-stone-50 p-4 text-xs leading-relaxed text-stone-700">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-stone-700" />
                  <div>
                    <strong className="block text-stone-900">Delivery &amp; Ordering</strong>
                    {product.specs.deliveryInfo}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Proof & FAQ */}
        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          <div className="rounded-xl border border-stone-200 bg-white p-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-stone-900">
              Customer Proof &amp; Live Demonstrations
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              We do not publish unverified reviews. You can watch real demonstration
              footage on our{" "}
              <Link href="/videos" className="font-semibold text-orange-700 hover:underline">
                Videos page
              </Link>{" "}
              or visit our Bengaluru showroom to see the {product.model} tested live
              before ordering.
            </p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-6 lg:col-span-7">
            <h2 className="text-lg font-bold text-stone-900">
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-3">
              {faqs.slice(0, 4).map((faq) => (
                <details
                  key={faq.id}
                  className="rounded-lg border border-stone-200 bg-stone-50 p-3.5"
                >
                  <summary className="cursor-pointer text-sm font-semibold text-stone-900">
                    {faq.question}
                  </summary>
                  <p className="mt-2 text-xs leading-relaxed text-stone-600">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-14">
            <h2 className="text-2xl font-bold text-stone-900">Related Stove Models</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Savings Calculator */}
      <div className="mt-16">
        <SavingsCalculator
          sectionId="product-savings"
          title={`Estimate Fuel Savings with ${product.name}`}
          defaultModel={product.model}
        />
      </div>

      {/* Mobile Sticky WhatsApp / Quote CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 p-3 backdrop-blur md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-stone-500">{product.model}</p>
            <p className="text-sm font-bold text-stone-900">
              ₹{product.price.toLocaleString("en-IN")}
            </p>
          </div>
          {product.purchasableOnline ? (
            <a
              href={buyWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white"
            >
              <FaWhatsapp className="h-4 w-4" />
              Buy on WhatsApp
            </a>
          ) : (
            <div className="flex flex-1 items-center gap-2">
              <Link
                href={`/commercial?model=${product.model}`}
                className="flex-1 rounded-lg bg-orange-700 px-3 py-2.5 text-center text-sm font-semibold text-white"
              >
                Request Quote
              </Link>
              <a
                href={quoteWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Enquiry"
                className="inline-flex items-center justify-center rounded-lg bg-[#16A34A] p-2.5 text-white"
              >
                <FaWhatsapp className="h-5 w-5" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
