import Link from "next/link";
import { faqs } from "@/data/faqs";

export default function HomeFaq() {
  return (
    <section id="faq" className="border-t border-stone-200 bg-stone-50 py-16 md:py-20">
      <div className="container mx-auto px-4 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
            Common Questions
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 md:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 md:text-base">
            Clear answers on fuel, electricity, warranty, delivery, and choosing the right model.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl space-y-3">
          {faqs.map((item) => (
            <details
              key={item.id}
              className="group rounded-xl border border-stone-200 bg-white p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-stone-900">
                <span>{item.question}</span>
                <span className="shrink-0 text-stone-400 transition-transform group-open:rotate-180">
                  ▾
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                {item.answer}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/faq"
            className="text-sm font-semibold text-orange-700 hover:text-orange-800 hover:underline"
          >
            View full FAQ page
          </Link>
        </div>
      </div>
    </section>
  );
}
