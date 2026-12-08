import SolutionLandingTemplate from "@/components/solutions/SolutionLandingTemplate";

export const metadata = {
  title: "Wood Gasifier Stoves for Hostels, PGs & Institutional Messes",
  description:
    "Dependable commercial wood gasifier stoves for student hostels, PGs, and institutional messes. Predictable daily meal costs across India.",
  alternates: {
    canonical: "/solutions/hostels",
  },
};

export default function HostelsSolutionPage() {
  return (
    <SolutionLandingTemplate
      eyebrow="Hostels, PGs & Mess Kitchens"
      headline="Wood Gasifier Stoves for Hostels"
      subheadline="Keep daily mess fuel costs predictable across breakfast, lunch, and dinner shifts with W2, W3, W4, and W8 stoves."
      problemTitle="Fixed Mess Budgets vs. Rising Gas Costs"
      problemDescription="Hostels and PGs operate on fixed per-student meal budgets where commercial LPG price spikes directly erode operating sustainability."
      solutionTitle="Right-Sized Capacity from 25 to 1,000+ Students"
      solutionDescription="Choose W2/W3 for smaller PGs or W4/W8 for large college hostels to shift bulk cooking onto locally available seasoned wood or biomass."
      recommendedModels={["W2", "W3", "W4", "W8"]}
      defaultCategory="Hostels"
      sourcePage="/solutions/hostels"
      posterImage="/images/generic/hotel-kitchen.webp"
      ytVideoId="5nEEU-ueDdk"
    />
  );
}
