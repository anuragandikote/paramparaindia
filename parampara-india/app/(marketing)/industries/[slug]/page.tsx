import { notFound } from "next/navigation";
import SolutionLandingTemplate from "@/components/solutions/SolutionLandingTemplate";
import { getIndustryBySlug, industries } from "@/data/industries";

export function generateStaticParams() {
  return industries
    .filter((i) => i.landingHref.startsWith("/industries/"))
    .map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = getIndustryBySlug(slug);
  if (!industry) return { title: "Industry Not Found" };

  return {
    title: industry.headline,
    description: industry.shortDescription,
    alternates: {
      canonical: `/industries/${industry.slug}`,
    },
  };
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = getIndustryBySlug(slug);
  if (!industry) notFound();

  return (
    <SolutionLandingTemplate
      eyebrow={`${industry.name} Cooking Solutions`}
      headline={industry.headline}
      subheadline={industry.shortDescription}
      problemTitle={`Fuel Challenges in ${industry.name}`}
      problemDescription={industry.problemStatement}
      solutionTitle="Parampara Wood Gasifier Advantage"
      solutionDescription={industry.solutionSummary}
      recommendedModels={industry.recommendedModels}
      defaultCategory={industry.name}
      sourcePage={`/industries/${industry.slug}`}
      posterImage={industry.image}
    />
  );
}
