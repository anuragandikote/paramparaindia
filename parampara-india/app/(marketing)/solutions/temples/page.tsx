import SolutionLandingTemplate from "@/components/solutions/SolutionLandingTemplate";

export const metadata = {
  title: "Wood Gasifier Stoves for Temples & Annadanam Kitchens",
  description:
    "High-capacity W4 and W8 wood gasifier stoves for temple prasadam and annadanam kitchens serving 100 to 1,000+ devotees.",
  alternates: {
    canonical: "/solutions/temples",
  },
};

export default function TemplesSolutionPage() {
  return (
    <SolutionLandingTemplate
      eyebrow="Temple & Annadanam Kitchens"
      headline="Wood Gasifier Stoves for Temples"
      subheadline="Cook daily prasadam and annadanam for hundreds of devotees with reduced smoke and efficient firewood consumption."
      problemTitle="Smoky Open Chulhas & High Firewood Consumption"
      problemDescription="Traditional open-fire temple chulhas consume excessive wood and fill kitchens with heavy smoke, while commercial LPG is costly for large devotee batches."
      solutionTitle="Cleaner, Controlled Gasification for Large Vessels"
      solutionDescription="Parampara W4 (100–300 persons) and W8 (250–1,000 persons) cast-iron stoves provide steady high heat with reduced smoke under proper operating conditions."
      recommendedModels={["W4", "W8"]}
      defaultCategory="Temples"
      sourcePage="/solutions/temples"
      posterImage="/images/generic/temple-kitchen.webp"
      ytVideoId="skfu_UBdYFY"
    />
  );
}
