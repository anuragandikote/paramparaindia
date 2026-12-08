import SolutionLandingTemplate from "@/components/solutions/SolutionLandingTemplate";

export const metadata = {
  title: "LPG Cost Reduction Solutions for Indian Kitchens",
  description:
    "Reduce commercial and domestic LPG dependence with Parampara forced-air wood gasifier stoves. Calculate estimated monthly savings and payback.",
  alternates: {
    canonical: "/lpg-cost-reduction",
  },
};

export default function LpgCostReductionPage() {
  return (
    <SolutionLandingTemplate
      eyebrow="Fuel Cost Optimization"
      headline="Lower Your Kitchen's Monthly LPG Expenditure"
      subheadline="Shift high-volume boiling, simmering, and bulk meal preparation from commercial LPG cylinders to forced-air wood gasification."
      problemTitle="Rising Commercial & Domestic LPG Costs"
      problemDescription="Continuous boiling, rice cooking, dal preparation, and slow simmering consume a large share of monthly LPG cylinders in Indian kitchens, directly impacting household budgets and commercial margins."
      solutionTitle="Shift Bulk Heat Loads to Forced-Air Wood Gasification"
      solutionDescription="Parampara Wood Gasifier Stoves burn seasoned wood and suitable biomass with forced-air combustion at 600–700°C, helping kitchens reduce LPG reliance for heavy cooking tasks while keeping smoke low under proper operation."
      recommendedModels={["W2", "W4", "W8"]}
      defaultCategory="Hotels"
      sourcePage="/lpg-cost-reduction"
      posterImage="/images/generic/hotel-kitchen.webp"
      ytVideoId="fjy_pfygjJc"
    />
  );
}
