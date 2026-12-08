import YearEndSaleBanner from "@/components/home/YearEndSaleBanner";
import Banner from "@/components/home/banner";
import CustomerSegmentation from "@/components/home/CustomerSegmentation";
import ProductsPreview from "@/components/home/productsPreview";
import HowItWorks from "@/components/home/howItWorks";
import SavingsCalculator from "@/components/home/savingsCalculator";
import IndustriesSection from "@/components/home/industriesSection";
import CustomerStories from "@/components/home/CustomerStories";
import WhyParampara from "@/components/home/WhyParampara";
import HomeFaq from "@/components/home/HomeFaq";
import FinalCta from "@/components/home/FinalCta";

export const revalidate = 3600;

export const metadata = {
  title: "Parampara India | Wood Gasifier Stoves for Homes & Commercial Kitchens",
  description:
    "Discover Parampara Wood Gasifier Stoves manufactured in Bengaluru for homes, hotels, temples, hostels, caterers, and commercial kitchens across India.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <>
      <YearEndSaleBanner />
      <Banner />
      <CustomerSegmentation />
      <ProductsPreview />
      <HowItWorks />
      <SavingsCalculator />
      <IndustriesSection />
      <CustomerStories />
      <WhyParampara />
      <HomeFaq />
      <FinalCta />
    </>
  );
}
