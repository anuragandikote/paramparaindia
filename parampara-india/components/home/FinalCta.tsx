"use client";

import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { getWhatsAppLink } from "@/common/getWhatsappLink";
import { trackWhatsappClick } from "@/lib/analytics";

export default function FinalCta() {
  return (
    <section className="bg-stone-900 py-16 text-white md:py-20">
      <div className="container mx-auto px-4 text-center md:px-8">
        <h2 className="mx-auto max-w-2xl text-2xl font-bold tracking-tight md:text-4xl">
          Ready to Reduce Your Kitchen&apos;s Fuel Expenses?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-stone-300 md:text-base">
          Order via WhatsApp, schedule a commercial demonstration, or speak
          directly with our Bengaluru team.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/domestic"
            className="inline-flex w-full items-center justify-center rounded-lg bg-orange-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700 sm:w-auto"
          >
            Shop Domestic Stoves
          </Link>
          <Link
            href="/commercial"
            className="inline-flex w-full items-center justify-center rounded-lg border border-stone-600 bg-stone-800 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-stone-700 sm:w-auto"
          >
            Request Commercial Consultation
          </Link>
          <a
            href={getWhatsAppLink({ page: "home" })}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsappClick({ location: "final_cta" })}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D] sm:w-auto"
          >
            <FaWhatsapp className="h-4 w-4" />
            Contact on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
