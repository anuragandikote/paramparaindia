import { PageHeader } from "@/components/common/page-header";
import { ProcurementManager } from "@/features/procurement/components/procurement-manager";

export const metadata = {
  title: "Procurement | Parampara CRM",
};

export default function ProcurementPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Procurement & Goods Receipts"
        description="Receive components from vendors & engineering works, allocate freight/job-work, and upload vendor bills."
      />
      <ProcurementManager />
    </div>
  );
}
