export const SITE_URL = "https://paramparaindia.in";
export const SITE_NAME = "Parampara India";

export const CONTACT_EMAIL = "info@paramparaindia.in";

export type PhoneContact = {
  display: string;
  tel: string;
  whatsapp: string;
};

/** Both numbers are on WhatsApp. Promotional site links use the first number. */
export const PHONES: readonly PhoneContact[] = [
  {
    display: "+91 80881 33619",
    tel: "+918088133619",
    whatsapp: "918088133619",
  },
  {
    display: "+91 96115 04978",
    tel: "+919611504978",
    whatsapp: "919611504978",
  },
];

export const PRIMARY_WHATSAPP_NUMBER = PHONES[0].whatsapp;

export const ADDRESS = {
  line: "Ground Floor, 46/1, Kanakapura Main Road, Near Silk Institute Metro Station, Talaghattapura, Bengaluru, Karnataka 560062",
  streetAddress:
    "Ground Floor, 46/1, Kanakapura Main Road, Near Silk Institute Metro Station, Talaghattapura",
  locality: "Bengaluru",
  region: "Karnataka",
  postalCode: "560062",
  country: "IN",
} as const;

export const LPG_SAVINGS_CLAIM = "Lower cooking fuel expenditure vs LPG in suitable applications";

/**
 * Diwali offer copy and the instant it stops showing.
 * `endsAt` is the last moment of 30 November 2026 in Asia/Kolkata.
 * The homepage banner hides once that instant has passed.
 */
export const DIWALI_OFFER = {
  label: "Diwali offer",
  headline: "Up to 10% off",
  validTill: "valid till 30 November 2026",
  greeting: "ದೀಪಾವಳಿ ಶುಭಾಶಯಗಳು",
  endsAt: "2026-11-30T23:59:59.999+05:30",
  whatsappMessage:
    "Hi, I'm interested in the Diwali offer: Up to 10% off, please send me more details. Thanks!",
} as const;

export function isDiwaliOfferActive(now: Date = new Date()) {
  return now.getTime() <= Date.parse(DIWALI_OFFER.endsAt);
}

export type YearEndOfferItem = {
  model: string;
  segment: string;
  discountLabel: string;
  originalPrice: number;
  salePrice: number;
  savings: number;
};

export const YEAR_END_OFFER = {
  label: "Year-End Sale",
  headline: "2026 year-end offers",
  subtext: "Sale prices include GST",
  validTill: "Ends 31 December 2026",
  endsAt: "2026-12-31T23:59:59.999+05:30",
  whatsappMessage:
    "Hello Parampara India, I'm interested in your Year-End Sale offer. Please share availability, delivery charges, and ordering details.",
  items: [
    { model: "W1", segment: "Home", discountLabel: "10% off", originalPrice: 6000, salePrice: 5400, savings: 600 },
    { model: "W1A", segment: "Home", discountLabel: "9% off", originalPrice: 6500, salePrice: 5900, savings: 600 },
    { model: "W2", segment: "Semi-commercial", discountLabel: "10% off", originalPrice: 9000, salePrice: 8100, savings: 900 },
    { model: "W3", segment: "Semi-commercial", discountLabel: "10% off", originalPrice: 10000, salePrice: 9000, savings: 1000 },
    { model: "W4", segment: "Commercial", discountLabel: "8% off", originalPrice: 20000, salePrice: 18400, savings: 1600 },
    { model: "W6", segment: "Commercial", discountLabel: "8% off", originalPrice: 28000, salePrice: 25800, savings: 2200 },
    { model: "W8", segment: "Commercial", discountLabel: "8% off", originalPrice: 32000, salePrice: 29400, savings: 2600 },
  ] as readonly YearEndOfferItem[],
} as const;

export function isYearEndOfferActive(now: Date = new Date()) {
  return now.getTime() <= Date.parse(YEAR_END_OFFER.endsAt);
}

export const WOOD_SAVINGS_CLAIM = "Efficient biomass consumption";

export const WARRANTY_AND_BLOWER_CARE =
  "Warranty: Stove – 1 year. Blower – 3 months. Covers manufacturing defects only. Blower care: Remove the blower from the stove once cooking is over. Do not leave it on the hot stove, even when switched off – heat from the cast-iron chamber can burn it out, and this is not covered by warranty.";

export const PUBLIC_ROUTES = [
  "/",
  "/products",
  "/domestic",
  "/commercial",
  "/pricing",
  "/lpg-cost-reduction",
  "/solutions/hotels",
  "/solutions/temples",
  "/solutions/hostels",
  "/industries",
  "/become-a-dealer",
  "/contact",
  "/faq",
  "/quiz",
  "/videos",
  "/privacy-policy",
  "/terms-and-conditions",
] as const;
