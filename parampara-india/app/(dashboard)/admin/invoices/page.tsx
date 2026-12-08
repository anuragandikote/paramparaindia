import { PageHeader } from "@/components/common/page-header";
import { InvoiceGenerator } from "@/features/invoices/components/invoice-generator";

export const metadata = {
  title: "Invoice Generator | Parampara CRM",
};

export default function InvoicesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoice Generator"
        description="Create GST-inclusive invoices with VRL pincode lookup and A4 PDF export."
      />
      <InvoiceGenerator />
    </div>
  );
}
