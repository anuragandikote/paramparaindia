import {
  isYearEndOfferActive,
  LPG_SAVINGS_CLAIM,
  WARRANTY_AND_BLOWER_CARE,
  YEAR_END_OFFER,
} from "@/data/site";

export type ProductCategory = "domestic" | "commercial";
export type ProductSegment = "domestic" | "semi-commercial" | "commercial";
export type ProductAvailability = "in_stock" | "made_to_order" | "enquiry_only";

export type ProductSpecs = {
  technology: string;
  material: string;
  fuel: string;
  temperature: string;
  dimensions: string;
  blower: string;
  packageContents: readonly string[];
  warranty: string;
  deliveryInfo: string;
};

export type Product = {
  /** Canonical URL slug, always lowercase. */
  id: string;
  /** Model code shown to customers, e.g. W1. */
  model: string;
  name: string;
  description: string;
  image?: string;
  gallery: string[];
  video?: string;
  ytShorts?: string;
  category: ProductCategory[];
  segment: ProductSegment;
  /** True when the model can be purchased directly via online cart/checkout. */
  purchasableOnline: boolean;
  /** Central inventory status; never hardcode stock status in UI components. */
  availability: ProductAvailability;
  availabilityLabel: string;
  bestseller: boolean;
  /** Current effective INR price (Year-End Sale price until 31 Dec 2026, then regular price), GST included. */
  price: number;
  /** Regular non-sale INR price, GST included. */
  originalPrice: number;
  /** Active offer label (e.g. "10% off") when Year-End Sale is active; otherwise null. */
  discountLabel: string | null;
  /** Active INR savings when Year-End Sale is active; otherwise 0. */
  offerSavings: number;
  priceLabel: string;
  capacityMin: number;
  capacityMax: number;
  capacityLabel: string;
  /** False for models that should not have a public page yet (W3A, W14). */
  hasPage: boolean;
  suitableFor: string;
  savings: string;
  specs: ProductSpecs;
};

export function formatInr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatPriceWithGst(amount: number) {
  return `${formatInr(amount)} (GST included)`;
}

const AVAILABILITY_LABELS: Record<ProductAvailability, string> = {
  in_stock: "Available for Order",
  made_to_order: "Manufactured to Order",
  enquiry_only: "Commercial Enquiry Only",
};

type ProductInput = Omit<
  Product,
  | "id"
  | "priceLabel"
  | "savings"
  | "gallery"
  | "availabilityLabel"
  | "specs"
  | "originalPrice"
  | "discountLabel"
  | "offerSavings"
> & {
  id?: string;
  gallery?: string[];
  specs?: Partial<ProductSpecs>;
};

function createProduct(input: ProductInput): Product {
  const offerActive = isYearEndOfferActive();
  const offer = offerActive
    ? YEAR_END_OFFER.items.find(
        (item) => item.model.toLowerCase() === input.model.toLowerCase()
      )
    : undefined;
  const effectivePrice = offer ? offer.salePrice : input.price;

  const defaultSpecs: ProductSpecs = {
    technology: "Forced-air Wood Gasifier",
    material: "Cast Iron",
    fuel: "Seasoned dry wood & suitable agricultural biomass",
    temperature: "600–700°C",
    dimensions: "To be confirmed — contact team for exact dimensions",
    blower: "Electric forced-air blower (exact wattage to be confirmed)",
    packageContents: [
      `${input.model} Wood Gasifier Stove unit`,
      "Forced-air blower unit (confirm exact accessories with sales)",
      "Operating & blower care instructions",
    ],
    warranty: WARRANTY_AND_BLOWER_CARE,
    deliveryInfo:
      "PAN India delivery available from Bengaluru. Shipping charges and dispatch timeline confirmed at checkout or enquiry.",
  };

  return {
    ...input,
    id: (input.id ?? input.model).toLowerCase(),
    gallery: input.gallery ?? (input.image ? [input.image] : []),
    price: effectivePrice,
    originalPrice: input.price,
    discountLabel: offer ? offer.discountLabel : null,
    offerSavings: offer ? offer.savings : 0,
    priceLabel: formatPriceWithGst(effectivePrice),
    availabilityLabel: AVAILABILITY_LABELS[input.availability],
    savings: LPG_SAVINGS_CLAIM,
    specs: {
      ...defaultSpecs,
      ...input.specs,
    },
  };
}

const catalog: Product[] = [
  createProduct({
    model: "W1",
    name: "W1 Wood Gasifier Stove",
    description:
      "Designed for 3–10 persons. Domestic and small kitchen friendly, cast iron, 600–700°C heat.",
    image: "/images/products/W1.webp",
    video: "/videos/all-in-one-english.mp4",
    ytShorts: "k-e1-w9Bvdw",
    category: ["domestic"],
    segment: "domestic",
    purchasableOnline: true,
    availability: "in_stock",
    bestseller: true,
    price: 6000,
    capacityMin: 3,
    capacityMax: 10,
    capacityLabel: "3–10 persons",
    hasPage: true,
    suitableFor: "Homes, small families",
  }),
  createProduct({
    model: "W1A",
    name: "W1A Wood Gasifier Stove",
    description:
      "Designed for 3–15 persons. Domestic and small kitchen friendly, cast iron, 600–700°C heat.",
    image: "/images/products/W1A.webp",
    video: "/videos/all-in-one-english.mp4",
    ytShorts: "DTO7vyJlBEE",
    category: ["domestic"],
    segment: "domestic",
    purchasableOnline: true,
    availability: "in_stock",
    bestseller: true,
    price: 6500,
    capacityMin: 3,
    capacityMax: 15,
    capacityLabel: "3–15 persons",
    hasPage: true,
    suitableFor: "Homes and small kitchens",
  }),
  createProduct({
    model: "W2",
    name: "W2 Wood Gasifier Stove",
    description:
      "Suitable for hotels, tea shops, and small-scale kitchens. Cast iron build with forced-air combustion.",
    image: "/images/products/W2.webp",
    video: "/videos/all-in-one-english.mp4",
    ytShorts: "kZPx_lvr4ng",
    category: ["domestic", "commercial"],
    segment: "semi-commercial",
    purchasableOnline: true,
    availability: "in_stock",
    bestseller: true,
    price: 9000,
    capacityMin: 5,
    capacityMax: 25,
    capacityLabel: "5–25 persons",
    hasPage: true,
    suitableFor: "Tea shops, small hotels, PGs",
  }),
  createProduct({
    model: "W3",
    name: "W3 Wood Gasifier Stove",
    description:
      "Suitable for hotels, tea shops, and small-scale kitchens. Cast iron build for higher daily output.",
    image: "/images/products/W3.webp",
    video: "/videos/all-in-one-english.mp4",
    ytShorts: "k5NPC1Jc9JQ",
    category: ["domestic", "commercial"],
    segment: "semi-commercial",
    purchasableOnline: true,
    availability: "in_stock",
    bestseller: false,
    price: 10000,
    capacityMin: 5,
    capacityMax: 40,
    capacityLabel: "5–40 persons",
    hasPage: true,
    suitableFor: "Tea shops, small hotels, PGs",
  }),
  createProduct({
    model: "W3A",
    name: "W3A Wood Gasifier Stove",
    description: "Wood gasifier stove for 10–70 persons.",
    category: ["commercial"],
    segment: "semi-commercial",
    purchasableOnline: false,
    availability: "enquiry_only",
    bestseller: false,
    price: 12000,
    capacityMin: 10,
    capacityMax: 70,
    capacityLabel: "10–70 persons",
    hasPage: false,
    suitableFor: "Larger commercial kitchens",
  }),
  createProduct({
    model: "W4",
    name: "W4 Wood Gasifier Stove",
    description:
      "Medium-large hotels, cloud kitchens, temples. Cook for 100–300 persons at a time.",
    image: "/images/products/W4.webp",
    video: "/videos/all-in-one-english.mp4",
    ytShorts: "5nEEU-ueDdk",
    category: ["commercial"],
    segment: "commercial",
    purchasableOnline: false,
    availability: "made_to_order",
    bestseller: true,
    price: 20000,
    capacityMin: 100,
    capacityMax: 300,
    capacityLabel: "100–300 persons",
    hasPage: true,
    suitableFor: "Medium hotels, hostels, temples",
  }),
  createProduct({
    model: "W6",
    name: "W6 Wood Gasifier Stove",
    description: "Commercial wood gasifier stove for medium-to-large kitchens.",
    category: ["commercial"],
    segment: "commercial",
    purchasableOnline: false,
    availability: "made_to_order",
    bestseller: false,
    price: 28000,
    capacityMin: 150,
    capacityMax: 600,
    capacityLabel: "Commercial scale",
    hasPage: false,
    suitableFor: "Hotels, hostels, commercial kitchens",
  }),
  createProduct({
    model: "W8",
    name: "W8 Wood Gasifier Stove",
    description:
      "Heavy commercial, cook for 250–1,000 persons. Large-scale hotels and caterers.",
    image: "/images/products/W8.webp",
    video: "/videos/all-in-one-english.mp4",
    category: ["commercial"],
    segment: "commercial",
    purchasableOnline: false,
    availability: "made_to_order",
    bestseller: true,
    price: 32000,
    capacityMin: 250,
    capacityMax: 1000,
    capacityLabel: "250–1,000 persons",
    hasPage: true,
    suitableFor: "Mid-day meals, industrial kitchens",
  }),
  createProduct({
    model: "W14",
    name: "W14 Wood Gasifier Stove",
    description: "Wood gasifier stove for about 1,500 persons.",
    category: ["commercial"],
    segment: "commercial",
    purchasableOnline: false,
    availability: "enquiry_only",
    bestseller: false,
    price: 42000,
    capacityMin: 1500,
    capacityMax: 1500,
    capacityLabel: "about 1,500 persons",
    hasPage: false,
    suitableFor: "Very large industrial kitchens",
  }),
];

/** Every model, including ones without a public page yet. */
export const allProducts: readonly Product[] = catalog;

/** Models that have a public product page and appear on the site. */
export const products: Product[] = catalog.filter((product) => product.hasPage);

export const publishedProducts = products;

export const domesticProducts: Product[] = products.filter(
  (product) => product.segment === "domestic" || product.segment === "semi-commercial"
);

export const commercialProducts: Product[] = products.filter(
  (product) => product.category.includes("commercial")
);

export const bestsellingProducts: Product[] = products.filter(
  (product) => product.bestseller
);

const startingPrice = Math.min(...products.map((product) => product.price));

export const STARTING_PRICE_LABEL = `Starting from ${formatPriceWithGst(startingPrice)}`;

export function getProductByModel(model: string) {
  return allProducts.find(
    (product) => product.model.toLowerCase() === model.toLowerCase()
  );
}

export function getProductBySlug(slug: string) {
  const normalized = slug.toLowerCase();
  return products.find((product) => product.id === normalized);
}

/** Canonical slug when `requested` matches a published model in any casing. */
export function getCanonicalProductSlug(requested: string) {
  return getProductBySlug(requested)?.id ?? null;
}

/**
 * Cheapest model in `source` whose capacity range includes `people`.
 * If none does, the next larger model, then the largest.
 * Defaults to published models. Pass `allProducts` to include models without a page.
 */
export function recommendProduct(
  people: number,
  source: readonly Product[] = products
) {
  const covering = source.filter(
    (product) => people >= product.capacityMin && people <= product.capacityMax
  );

  if (covering.length > 0) {
    return [...covering].sort((a, b) => a.price - b.price)[0];
  }

  const larger = [...source]
    .filter((product) => product.capacityMin > people)
    .sort((a, b) => a.capacityMin - b.capacityMin);

  if (larger.length > 0) {
    return larger[0];
  }

  return [...source].sort((a, b) => b.capacityMax - a.capacityMax)[0];
}
