import { LPG_SAVINGS_CLAIM } from "@/data/site";

/**
 * Last moment the year-end hero stays up: 31 December 2026, 23:59 Asia/Kolkata.
 * At that instant the homepage falls back to the regular hero.
 */
export const YEAR_END_SALE_ENDS_AT = "2026-12-31T23:59:00+05:30";

export const YEAR_END_SALE_TITLE = "Year-End Sale";
export const YEAR_END_SALE_VALID_TILL = "valid till 31 December 2026";
export const YEAR_END_SALE_HEADLINE = `${YEAR_END_SALE_TITLE} – ${YEAR_END_SALE_VALID_TILL}`;

export const YEAR_END_SALE_PRODUCT_LINE = "Smokeless wood gasifier stoves. No smoke.";

export const YEAR_END_SALE_PROOF = [
  LPG_SAVINGS_CLAIM,
  "ISO Certified Company",
  "Free demo",
  "1-year warranty",
] as const;

export const YEAR_END_SALE_WHATSAPP_MESSAGE =
  "Hi Parampara India, I want to book a free demo of a smokeless wood gasifier stove. I saw your Year-End Sale, valid till 31 December 2026.";

export type YearEndOffer = {
  model: string;
  /** INR, GST included. */
  salePrice: number;
  /** INR, GST included. Shown struck through. */
  regularPrice: number;
  audience: string;
};

export const YEAR_END_OFFERS: readonly YearEndOffer[] = [
  { model: "W1", salePrice: 5400, regularPrice: 6000, audience: "Home" },
  { model: "W1A", salePrice: 5900, regularPrice: 6500, audience: "Home" },
  { model: "W2", salePrice: 8100, regularPrice: 9000, audience: "Semi-commercial" },
  { model: "W3", salePrice: 9000, regularPrice: 10000, audience: "Semi-commercial" },
  { model: "W4", salePrice: 18400, regularPrice: 20000, audience: "Commercial" },
  { model: "W6", salePrice: 25800, regularPrice: 28000, audience: "Commercial" },
  { model: "W8", salePrice: 29400, regularPrice: 32000, audience: "Commercial" },
];

/** Models shown before the “see all offers” jump. */
export const YEAR_END_FEATURED_OFFERS = YEAR_END_OFFERS.slice(0, 4);

export type YearEndCountdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
};

export function yearEndSaleEndsAtMs() {
  return Date.parse(YEAR_END_SALE_ENDS_AT);
}

export function isYearEndSaleActive(now: Date = new Date()) {
  return now.getTime() < yearEndSaleEndsAtMs();
}

export function getYearEndCountdown(now: Date = new Date()): YearEndCountdown {
  const totalMs = yearEndSaleEndsAtMs() - now.getTime();
  if (totalMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs };
  }

  const totalSeconds = Math.floor(totalMs / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    totalMs,
  };
}

export function yearEndSavings(offer: YearEndOffer) {
  return offer.regularPrice - offer.salePrice;
}

export function yearEndPercentOff(offer: YearEndOffer) {
  return Math.round((yearEndSavings(offer) / offer.regularPrice) * 100);
}

export function getYearEndOffer(model: string) {
  const key = model.toLowerCase();
  return YEAR_END_OFFERS.find((offer) => offer.model.toLowerCase() === key) ?? null;
}

/** Sale price while the offer is active, otherwise the catalog price. */
export function resolveModelPrice(model: string, regularPrice: number, now: Date = new Date()) {
  const offer = isYearEndSaleActive(now) ? getYearEndOffer(model) : null;
  if (!offer) {
    return { onSale: false as const, price: regularPrice, regularPrice, offer: null };
  }
  return {
    onSale: true as const,
    price: offer.salePrice,
    regularPrice: offer.regularPrice,
    offer,
  };
}
