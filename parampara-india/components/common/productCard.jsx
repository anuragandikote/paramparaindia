"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { getProductWhatsAppLink } from "@/common/getWhatsappLink";

export default function ProductCard({ product, priority = false }) {
  const whatsappHref = getProductWhatsAppLink(
    product,
    product.purchasableOnline ? "purchase" : "quote"
  );

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition-shadow hover:shadow-md">
      <Link
        href={`/products/${product.id}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100"
      >
        {product.image ? (
          <Image
            src={product.image}
            alt={`${product.name} — ${product.capacityLabel}`}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone-500">
            {product.model}
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-stone-800 shadow-sm">
          {product.segment === "semi-commercial"
            ? "Semi-Commercial"
            : product.segment === "commercial"
              ? "Commercial"
              : "Domestic"}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">
            Model {product.model}
          </p>
          <h3 className="mt-0.5 text-lg font-bold text-stone-900">
            <Link href={`/products/${product.id}`} className="hover:text-orange-700">
              {product.name}
            </Link>
          </h3>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-600">
          {product.description}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-stone-50 p-3 text-xs">
          <div>
            <dt className="text-stone-500">Cooking Capacity</dt>
            <dd className="mt-0.5 font-semibold text-stone-900">{product.capacityLabel}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Price (GST incl.)</dt>
            <dd className="mt-0.5 flex flex-wrap items-baseline gap-1.5">
              <span className="font-semibold text-stone-900">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              {product.discountLabel && product.originalPrice > product.price && (
                <>
                  <span className="text-[11px] text-stone-400 line-through">
                    ₹{product.originalPrice.toLocaleString("en-IN")}
                  </span>
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                    {product.discountLabel}
                  </span>
                </>
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex items-center gap-2.5 pt-1">
          {product.purchasableOnline ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#16A34A] px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
            >
              <FaWhatsapp className="h-4 w-4" />
              Buy on WhatsApp
            </a>
          ) : (
            <Link
              href={`/commercial?model=${product.model}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-stone-800"
            >
              Request a Quote
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}

          <Link
            href={`/products/${product.id}`}
            className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-stone-800 transition-colors hover:bg-stone-50"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
