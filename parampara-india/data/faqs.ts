import { ADDRESS, WARRANTY_AND_BLOWER_CARE } from "@/data/site";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  category: "operation" | "fuel" | "selection" | "support";
};

export const faqs: FaqItem[] = [
  {
    id: "how-it-works",
    question: "How does a wood gasifier stove work?",
    answer:
      "A wood gasifier stove uses forced-air combustion to convert seasoned wood or suitable biomass into combustible gas inside the chamber. That gas burns cleanly at high temperatures (600–700°C), delivering efficient heat with reduced smoke under proper operating conditions.",
    category: "operation",
  },
  {
    id: "suitable-fuel",
    question: "What fuel is suitable for Parampara Wood Gasifier Stoves?",
    answer:
      "Dry, seasoned wood pieces and suitable agricultural biomass (such as wood briquettes or dry coconut shells, depending on model) work best. Avoid wet or green wood, as moisture reduces combustion efficiency and increases smoke.",
    category: "fuel",
  },
  {
    id: "lpg-replacement",
    question: "Can a wood gasifier stove replace LPG in my kitchen?",
    answer:
      "Many homes and commercial kitchens shift bulk boiling, curries, rice, and slow-cooking tasks from LPG to a wood gasifier stove to reduce LPG dependence and lower monthly fuel expenditure. Exact savings depend on your fuel prices, cooking hours, and usage.",
    category: "fuel",
  },
  {
    id: "electricity-requirements",
    question: "Does the stove require electricity?",
    answer:
      "Yes, the forced-air blower requires a standard power supply (or compatible backup power where needed). Exact blower specifications vary by model — contact our Bengaluru team for model-specific electrical details.",
    category: "operation",
  },
  {
    id: "installation",
    question: "How is installation handled, and is a live demo available?",
    answer: `We provide installation guidance for all models and live product demonstrations at our Bengaluru showroom (${ADDRESS.line}) as well as video/consultation support for customers across India.`,
    category: "support",
  },
  {
    id: "maintenance",
    question: "What maintenance is required?",
    answer:
      "Regular maintenance is simple: empty cool ash after cooking, use dry biomass fuel, and always remove the blower from the hot cast-iron stove once cooking is finished so residual heat does not damage the blower.",
    category: "operation",
  },
  {
    id: "warranty",
    question: "What is the warranty on Parampara stoves and blowers?",
    answer: WARRANTY_AND_BLOWER_CARE,
    category: "support",
  },
  {
    id: "delivery",
    question: "Do you deliver across India?",
    answer:
      "Yes, we offer PAN India shipping from our Bengaluru manufacturing facility. Dispatch timelines and freight charges depend on the stove model and delivery location.",
    category: "support",
  },
  {
    id: "product-selection",
    question: "Which stove model should I choose?",
    answer:
      "Selection depends on daily cooking volume: W1 (3–10 persons) and W1A (3–15 persons) suit domestic kitchens; W2 (5–25) and W3 (5–40) fit small hotels, tea shops, and PGs; W4 (100–300) and W8 (250–1,000) serve large commercial and institutional kitchens.",
    category: "selection",
  },
];
