import { PageHeader } from "@/components/common/page-header";
import { VendorsManager } from "@/features/vendors/components/vendors-manager";

export const metadata = {
  title: "Vendors | Parampara CRM",
};

export default function VendorsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendors & Engineering Works"
        description="Manage component suppliers, fabricators, GSTIN details, and procurement spend."
      />
      <VendorsManager />
    </div>
  );
}
