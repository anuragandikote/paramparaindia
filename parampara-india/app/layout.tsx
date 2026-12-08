import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { Providers } from "@/components/common/providers";
import AnalyticsScripts from "@/components/analytics/AnalyticsScripts";
import { RouteProgressBar } from "@/components/common/RouteProgressBar";
import {
  ADDRESS,
  CONTACT_EMAIL,
  PHONES,
  SITE_NAME,
  SITE_URL,
} from "@/data/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Parampara India | Wood Gasifier Stoves for Homes & Commercial Kitchens",
    template: "%s | Parampara India",
  },
  description:
    "Parampara India manufactures forced-air wood gasifier stoves in Bengaluru for homes, hotels, temples, hostels, caterers, and commercial kitchens across India.",
  keywords: [
    "wood gasifier stove",
    "wood gasifier stove price",
    "commercial wood gasifier stove",
    "smokeless wood stove",
    "wood gasifier stove manufacturer India",
    "commercial cooking stove",
    "wood stove for hotels",
    "LPG alternative for commercial kitchens",
    "industrial wood-fired stove",
    "wood gasifier stove for home",
    "Parampara India",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Parampara India | Wood Gasifier Stoves",
    description:
      "Smarter cooking and lower fuel expenditure with forced-air wood gasifier stoves manufactured in Bengaluru, delivered across India.",
    images: [
      {
        url: "/images/banner/website-banner.webp",
        width: 1200,
        height: 630,
        alt: "Parampara India Wood Gasifier Stove",
      },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white text-stone-900`}
      >
        {/* Organization Schema */}
        <Script
          id="organization-schema"
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: SITE_NAME,
              url: SITE_URL,
              logo: `${SITE_URL}/images/logo.png`,
              email: CONTACT_EMAIL,
              description:
                "Manufacturer of domestic, semi-commercial, and commercial wood gasifier stoves in Bengaluru, Karnataka, India.",
              address: {
                "@type": "PostalAddress",
                streetAddress: ADDRESS.streetAddress,
                addressLocality: ADDRESS.locality,
                addressRegion: ADDRESS.region,
                postalCode: ADDRESS.postalCode,
                addressCountry: ADDRESS.country,
              },
              telephone: PHONES.map((phone) => phone.tel),
              contactPoint: PHONES.map((phone) => ({
                "@type": "ContactPoint",
                telephone: phone.tel,
                contactType: "Sales",
                email: CONTACT_EMAIL,
                areaServed: "IN",
              })),
              sameAs: [
                "https://www.instagram.com/indiaparampara",
                "https://www.youtube.com/@BadukinaButthi",
              ],
            }),
          }}
        />
        <Providers>
          <Suspense fallback={null}>
            <RouteProgressBar />
          </Suspense>
          <AnalyticsScripts />
          {children}
        </Providers>
      </body>
    </html>
  );
}
