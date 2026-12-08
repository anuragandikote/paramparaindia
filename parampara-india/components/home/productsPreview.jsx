"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { bestsellingProducts, STARTING_PRICE_LABEL } from "@/data/products";
import ProductCard from "../common/productCard";

export default function ProductsPreview() {
  return (
    <section id="products" className="border-t border-stone-200 bg-stone-50 py-16 md:py-20">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
              {STARTING_PRICE_LABEL}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 md:text-4xl">
              Bestselling Wood Gasifier Stoves
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 md:text-base">
              Cast-iron forced-air wood gasifier stoves across domestic,
              semi-commercial, and heavy commercial capacities.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-700 hover:text-orange-800"
          >
            View all models
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {bestsellingProducts.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              priority={idx < 3}
              listIndex={idx}
            />
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white p-6 sm:flex-row">
          <div>
            <h3 className="text-base font-bold text-stone-900">
              Not sure which capacity fits your kitchen?
            </h3>
            <p className="mt-1 text-sm text-stone-600">
              Answer a few quick questions about your daily meal count and fuel setup.
            </p>
          </div>
          <Link
            href="/quiz"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-stone-800"
          >
            Take Stove Selection Quiz
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
