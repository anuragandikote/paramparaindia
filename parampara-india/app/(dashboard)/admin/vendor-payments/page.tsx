import { PageHeader } from "@/components/common/page-header";
import { VendorPaymentsManager } from "@/features/vendor-payments/components/vendor-payments-manager";

export const metadata = {
  title: "Vendor Payments | Parampara CRM",
};

export default function VendorPaymentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendor Payments & Payables"
        description="Settle supplier purchase bills, manage vendor advances, and monitor overdue & upcoming obligations."
      />
      <VendorPaymentsManager />
    </div>
  );
}
