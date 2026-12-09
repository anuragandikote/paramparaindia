"use client";

import Link from "next/link";
import Image from "next/image";
import { FaWhatsapp } from "react-icons/fa";
import { HiMenu, HiX, HiChevronDown } from "react-icons/hi";
import { useEffect, useState } from "react";
import { getWhatsAppLink } from "@/common/getWhatsappLink";
import { trackWhatsappClick } from "@/lib/analytics";

const whatsappHref = getWhatsAppLink({ page: "home" });

const primaryNav = [
  { label: "All Stoves", href: "/products" },
  { label: "Domestic", href: "/domestic" },
  { label: "Commercial", href: "/commercial" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

const resourceNav = [
  { label: "Stove Quiz", href: "/quiz" },
  { label: "Videos & Demos", href: "/videos" },
  { label: "Industries We Serve", href: "/industries" },
  { label: "LPG Cost Reduction", href: "/lpg-cost-reduction" },
  { label: "Become a Dealer", href: "/become-a-dealer" },
  { label: "FAQ", href: "/faq" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-[100] border-b transition-all duration-200 ${scrolled
          ? "border-stone-200 bg-white/95 backdrop-blur shadow-sm"
          : "border-stone-100 bg-white"
          }`}
      >
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/images/logo.png"
              alt="Parampara India"
              width={136}
              height={64}
              priority
              className="h-auto w-auto object-cover -ml-4"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
            {primaryNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-stone-700 transition-colors hover:text-orange-700"
              >
                {item.label}
              </Link>
            ))}

            <div
              className="relative"
              onMouseEnter={() => setDropdownOpen(true)}
              onMouseLeave={() => setDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-1 text-stone-700 transition-colors hover:text-orange-700"
              >
                Solutions &amp; Guides
                <HiChevronDown
                  className={`h-4 w-4 transition-transform ${dropdownOpen ? "rotate-180" : ""
                    }`}
                />
              </button>

              <div
                className={`absolute left-0 top-full mt-2 w-56 rounded-xl border border-stone-200 bg-white py-1.5 shadow-lg transition-all duration-150 ${dropdownOpen
                  ? "visible translate-y-0 opacity-100"
                  : "invisible -translate-y-1 opacity-0"
                  }`}
              >
                {resourceNav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50 hover:text-orange-700"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsappClick({ location: "navbar" })}
              className="hidden md:inline-flex items-center gap-2 rounded-lg bg-[#16A34A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
            >
              <FaWhatsapp className="h-4 w-4" />
              Buy on WhatsApp
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-stone-700 hover:bg-stone-100 lg:hidden"
            >
              <HiMenu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          className="fixed inset-0 z-[200] bg-black/40"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed right-0 top-0 z-[201] flex h-full w-72 flex-col bg-white shadow-2xl transition-transform duration-300 ${menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <span className="text-base font-bold text-stone-900">Menu</span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100"
          >
            <HiX className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {primaryNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-100"
            >
              {item.label}
            </Link>
          ))}

          <div className="my-3 border-t border-stone-200 pt-3">
            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
              Solutions &amp; Guides
            </p>
            {resourceNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm text-stone-700 hover:bg-stone-100"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        <div className="border-t border-stone-200 p-4">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsappClick({ location: "mobile_drawer" })}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#15803D]"
          >
            <FaWhatsapp className="h-5 w-5" />
            Chat on WhatsApp
          </a>
        </div>
      </aside>
    </>
  );
}
