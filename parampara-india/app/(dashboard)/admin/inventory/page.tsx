import { PageHeader } from "@/components/common/page-header";
import { InventoryManager } from "@/features/inventory/components/inventory-manager";

export const metadata = {
  title: "Inventory & BOM | Parampara CRM",
};

export default function InventoryPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory & Bill of Materials"
        description="Track raw components, finished wood gasifier stoves, moving-average unit costs, BOMs, and stock ledger movements."
      />
      <InventoryManager />
    </div>
  );
}
