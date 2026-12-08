import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import FloatingWhatsAppCTA from "@/common/floatingWhatsappCTA";

export default function MarketingLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="min-h-screen">{children}</main>
      <Footer />
      <FloatingWhatsAppCTA />
    </>
  );
}
