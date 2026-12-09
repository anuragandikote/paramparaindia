import { PageHeader } from "@/components/common/page-header";
import { PurchaseBillsManager } from "@/features/purchase-bills/components/purchase-bills-manager";

export const metadata = {
  title: "Purchase Bills | Parampara CRM",
};

export default function PurchaseBillsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase Bills & Vendor Payables"
        description="Record vendor invoices, allocate freight & landed costs, separate recoverable input GST, and post to inventory."
      />
      <PurchaseBillsManager />
    </div>
  );
}
