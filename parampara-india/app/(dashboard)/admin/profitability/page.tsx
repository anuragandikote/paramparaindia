import { PageHeader } from "@/components/common/page-header";
import { getProfitabilityReport } from "@/lib/analytics/profitability";
import { ProfitabilityDashboard } from "@/features/analytics/components/profitability-dashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Actual Profitability | Parampara CRM",
};

export default async function ProfitabilityPage() {
  const initialData = await getProfitabilityReport();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Actual Profitability & Financial Reports"
        description="Real-time P&L, historical COGS, gross margin, operating expenses, inventory valuation, and vendor payables."
      />
      <ProfitabilityDashboard initialData={initialData} />
    </div>
  );
}
