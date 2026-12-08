import SolutionLandingTemplate from "@/components/solutions/SolutionLandingTemplate";

export const metadata = {
  title: "Wood Gasifier Stoves for Hotels & Restaurants",
  description:
    "Reduce hotel kitchen LPG expenses with Parampara W2, W3, W4, and W8 wood gasifier stoves. High-temperature forced-air combustion built for commercial kitchens.",
  alternates: {
    canonical: "/solutions/hotels",
  },
};

export default function HotelsSolutionPage() {
  return (
    <SolutionLandingTemplate
      eyebrow="Hotel & Restaurant Kitchens"
      headline="Wood Gasifier Stoves for Hotels"
      subheadline="Cut commercial LPG dependence on bulk curries, dal, rice, and stock boiling with cast-iron forced-air gasifier stoves."
      problemTitle="High Monthly Commercial LPG Bills"
      problemDescription="Hotels running breakfast, lunch, and dinner shifts spend heavily on commercial LPG cylinders for continuous boiling and prep."
      solutionTitle="High-Temperature Forced-Air Biomass Cooking"
      solutionDescription="Parampara W2, W3, W4, and W8 stoves deliver 600–700°C heat using dry wood or biomass, handling 25 to 1,000+ meals with lower fuel expenditure."
      recommendedModels={["W2", "W3", "W4", "W8"]}
      defaultCategory="Hotels"
      sourcePage="/solutions/hotels"
      posterImage="/images/generic/hotel-kitchen.webp"
      ytVideoId="fjy_pfygjJc"
    />
  );
}
