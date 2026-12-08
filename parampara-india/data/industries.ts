export type IndustryItem = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  headline: string;
  problemStatement: string;
  solutionSummary: string;
  recommendedModels: string[];
  image: string;
  landingHref: string;
};

export const industries: IndustryItem[] = [
  {
    id: "hotels",
    slug: "hotels",
    name: "Hotels",
    shortDescription:
      "High-heat forced-air wood gasifier stoves for bulk hotel meal preparation.",
    headline: "Wood Gasifier Stoves for Hotels",
    problemStatement:
      "Commercial LPG cylinders represent a recurring high monthly expense for busy hotel kitchens running continuous shifts.",
    solutionSummary:
      "Parampara W2, W3, W4, and W8 stoves provide steady high-temperature heat using dry wood or biomass, helping hotels reduce LPG dependence for bulk boiling, curries, and prep.",
    recommendedModels: ["W2", "W3", "W4", "W8"],
    image: "/images/generic/hotel-kitchen.webp",
    landingHref: "/solutions/hotels",
  },
  {
    id: "restaurants",
    slug: "restaurants",
    name: "Restaurants",
    shortDescription:
      "Consistent flame control for curries, gravies, and high-volume prep.",
    headline: "Wood Gasifier Stoves for Restaurants",
    problemStatement:
      "Rising commercial gas costs squeeze restaurant margins, especially for slow-simmered gravies, biryanis, and stock preparation.",
    solutionSummary:
      "Forced-air gasification delivers 600–700°C heat with reduced smoke under proper operating conditions, ideal for restaurant back-kitchen bulk cooking.",
    recommendedModels: ["W2", "W3", "W4"],
    image: "/images/generic/cloud-kitchen.webp",
    landingHref: "/industries/restaurants",
  },
  {
    id: "temples",
    slug: "temples",
    name: "Temples",
    shortDescription:
      "Reliable, high-capacity stoves built for daily annadanam and prasadam kitchens.",
    headline: "Wood Gasifier Stoves for Temples & Annadanam",
    problemStatement:
      "Traditional open wood chulhas produce heavy smoke and consume excessive firewood, while LPG is expensive for feeding hundreds of devotees daily.",
    solutionSummary:
      "Parampara W4 and W8 models handle 100 to 1,000+ servings per batch with cleaner forced-air combustion and efficient biomass usage.",
    recommendedModels: ["W4", "W8"],
    image: "/images/generic/temple-kitchen.webp",
    landingHref: "/solutions/temples",
  },
  {
    id: "hostels",
    slug: "hostels",
    name: "Hostels",
    shortDescription:
      "Dependable daily meal preparation for student hostels and PG accommodations.",
    headline: "Wood Gasifier Stoves for Hostels & PGs",
    problemStatement:
      "Hostel messes cook three structured meals a day on fixed budgets, making commercial LPG price fluctuations difficult to absorb.",
    solutionSummary:
      "From small PGs (W2/W3) to large college hostels (W4/W8), Parampara stoves offer predictable fuel costs using locally sourced seasoned wood or biomass.",
    recommendedModels: ["W2", "W3", "W4", "W8"],
    image: "/images/generic/hotel-kitchen.webp",
    landingHref: "/solutions/hostels",
  },
  {
    id: "caterers",
    slug: "catering-companies",
    name: "Catering Companies",
    shortDescription:
      "High-output cast-iron stoves built for large event and batch cooking.",
    headline: "Wood Gasifier Stoves for Catering Companies",
    problemStatement:
      "Event caterers need fast heat-up times for large vessels while keeping fuel logistics and cost per plate under control.",
    solutionSummary:
      "W4 and W8 gasifier stoves deliver high-temperature cooking for 100–1,000+ plates with durable cast-iron construction.",
    recommendedModels: ["W3", "W4", "W8"],
    image: "/images/generic/catering-kitchen.webp",
    landingHref: "/industries/catering-companies",
  },
  {
    id: "marriage-halls",
    slug: "marriage-halls",
    name: "Marriage Halls",
    shortDescription:
      "Heavy-duty cooking capacity for kalyana mandapams and banquet kitchens.",
    headline: "Wood Gasifier Stoves for Marriage Halls",
    problemStatement:
      "Banquet and marriage hall kitchens face peak batch loads where traditional wood fires create excessive smoke and commercial gas cylinders run out mid-event.",
    solutionSummary:
      "Parampara W4 and W8 stoves provide high-output thermal performance with cleaner combustion and straightforward ash disposal.",
    recommendedModels: ["W4", "W8"],
    image: "/images/generic/catering-kitchen.webp",
    landingHref: "/industries/marriage-halls",
  },
  {
    id: "food-carts",
    slug: "food-carts",
    name: "Food Carts",
    shortDescription:
      "Compact W1A, W2, and W3 stoves for tea stalls, snack carts, and kiosks.",
    headline: "Wood Gasifier Stoves for Food Carts & Tea Stalls",
    problemStatement:
      "Small food carts and tea stalls often rely on expensive cylinders or smoky charcoal setups that cut into daily profits.",
    solutionSummary:
      "Compact models like W1A and W2 offer high heat for boiling, frying, and tea preparation in a small footprint.",
    recommendedModels: ["W1A", "W2", "W3"],
    image: "/images/generic/home-kitchen.webp",
    landingHref: "/industries/food-carts",
  },
  {
    id: "institutional-kitchens",
    slug: "institutional-kitchens",
    name: "Institutional Kitchens",
    shortDescription:
      "Consistent bulk cooking for schools, mid-day meal centres, and ashrams.",
    headline: "Wood Gasifier Stoves for Institutional Kitchens",
    problemStatement:
      "Institutions preparing hundreds of meals daily require durable equipment that lowers recurring fuel expenditure without slowing down kitchen staff.",
    solutionSummary:
      "Parampara W4 and W8 stoves are designed for continuous institutional workloads with PAN India delivery and support.",
    recommendedModels: ["W4", "W8"],
    image: "/images/generic/factory.webp",
    landingHref: "/industries/institutional-kitchens",
  },
  {
    id: "industrial-cooking",
    slug: "industrial-cooking",
    name: "Industrial Cooking",
    shortDescription:
      "Heavy-duty thermal output for food processing, jaggery, and factory canteens.",
    headline: "Wood Gasifier Stoves for Industrial Cooking Applications",
    problemStatement:
      "Industrial food processors and factory canteens face steep fossil-fuel bills for continuous heating and boiling operations.",
    solutionSummary:
      "Cast-iron W8 and higher-capacity commercial models support demanding industrial cooking and heating applications.",
    recommendedModels: ["W4", "W8"],
    image: "/images/generic/factory.webp",
    landingHref: "/industries/industrial-cooking",
  },
];

export function getIndustryBySlug(slug: string): IndustryItem | undefined {
  return industries.find((item) => item.slug === slug);
}
