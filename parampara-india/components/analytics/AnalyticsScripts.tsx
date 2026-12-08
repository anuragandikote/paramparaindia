"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  captureAttribution,
  hasAnalyticsConsent,
  setAnalyticsConsent,
  trackPageView,
} from "@/lib/analytics";

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-2LB5XHEMS7";
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;

export default function AnalyticsScripts() {
  const pathname = usePathname();
  const [showConsentBanner, setShowConsentBanner] = useState(false);

  useEffect(() => {
    captureAttribution();
    if (typeof window !== "undefined") {
      const stored = window.localStorage.getItem("parampara_analytics_consent");
      if (!stored) {
        const timer = window.setTimeout(() => setShowConsentBanner(true), 0);
        return () => window.clearTimeout(timer);
      }
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (pathname && hasAnalyticsConsent()) {
      trackPageView(pathname);
    }
  }, [pathname]);

  const handleConsent = (choice: "granted" | "denied") => {
    setAnalyticsConsent(choice);
    setShowConsentBanner(false);
  };

  return (
    <>
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      />
      <Script
        id="google-analytics-config"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}', {
              page_title: document.title,
              page_location: window.location.href
            });
            ${GOOGLE_ADS_ID ? `gtag('config', '${GOOGLE_ADS_ID}');` : ""}
          `,
        }}
      />

      {GTM_ID && (
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${GTM_ID}');
            `,
          }}
        />
      )}

      {META_PIXEL_ID && (
        <Script
          id="meta-pixel"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${META_PIXEL_ID}');
              fbq('track', 'PageView');
            `,
          }}
        />
      )}

      {showConsentBanner && (
        <div
          role="dialog"
          aria-label="Cookie and analytics preferences"
          className="fixed bottom-4 left-4 z-50 max-w-sm rounded-xl border border-stone-200 bg-white/95 p-4 shadow-lg backdrop-blur"
        >
          <p className="text-xs leading-relaxed text-stone-700">
            We use analytics cookies to understand stove interest and improve your experience. No sensitive personal data is shared with analytics tools.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleConsent("granted")}
              className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => handleConsent("denied")}
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              Decline
            </button>
          </div>
        </div>
      )}
    </>
  );
}
