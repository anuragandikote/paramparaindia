import Link from "next/link";
import { getWhatsAppLink } from "@/common/getWhatsappLink";
import { ADDRESS, CONTACT_EMAIL, PHONES } from "@/data/site";

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-stone-950 text-stone-300">
      <div className="container mx-auto grid gap-10 px-4 py-14 md:grid-cols-4 md:px-8">
        <div>
          <h3 className="text-base font-bold text-white">Parampara India</h3>
          <p className="mt-3 text-sm leading-relaxed text-stone-400">
            Manufacturer of forced-air wood gasifier stoves for domestic,
            semi-commercial, and commercial kitchens across India.
          </p>
          <div className="mt-4 space-y-2 text-sm">
            <p className="text-stone-300">{ADDRESS.line}</p>
            {PHONES.map((phone) => (
              <p key={phone.tel} className="flex flex-wrap items-center gap-2">
                <a href={`tel:${phone.tel}`} className="text-white hover:underline">
                  {phone.display}
                </a>
                <span className="text-stone-600">·</span>
                <a
                  href={getWhatsAppLink({ phone: phone.whatsapp, page: "contact" })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:underline"
                >
                  WhatsApp
                </a>
              </p>
            ))}
            <p>
              <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-white hover:underline">
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Stoves &amp; Shopping
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/products" className="hover:text-white">All Wood Gasifier Stoves</Link></li>
            <li><Link href="/domestic" className="hover:text-white">Domestic Stoves (W1, W1A)</Link></li>
            <li><Link href="/commercial" className="hover:text-white">Commercial Stoves (W4, W8)</Link></li>
            <li><Link href="/pricing" className="hover:text-white">Pricing &amp; Models</Link></li>
            <li><Link href="/quiz" className="hover:text-white">Stove Selection Quiz</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Commercial Solutions
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/solutions/hotels" className="hover:text-white">Stoves for Hotels</Link></li>
            <li><Link href="/solutions/temples" className="hover:text-white">Stoves for Temples</Link></li>
            <li><Link href="/solutions/hostels" className="hover:text-white">Stoves for Hostels</Link></li>
            <li><Link href="/lpg-cost-reduction" className="hover:text-white">LPG Cost Reduction</Link></li>
            <li><Link href="/industries" className="hover:text-white">All Industries We Serve</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Company &amp; Support
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/become-a-dealer" className="hover:text-white">Become a Dealer</Link></li>
            <li><Link href="/videos" className="hover:text-white">Product Demonstrations</Link></li>
            <li><Link href="/faq" className="hover:text-white">Frequently Asked Questions</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact &amp; Bengaluru Showroom</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms-and-conditions" className="hover:text-white">Terms &amp; Conditions</Link></li>
            <li>
              <a
                href="https://www.youtube.com/@BadukinaButthi"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                YouTube Channel
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/indiaparampara"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                Instagram (@indiaparampara)
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-800 px-4 py-5 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} Parampara India, Bengaluru. All rights reserved.
      </div>
    </footer>
  );
}
