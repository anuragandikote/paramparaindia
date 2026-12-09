import { PageHeader } from "@/components/common/page-header";
import { ExpensesManager } from "@/features/expenses/components/expenses-manager";

export const metadata = {
  title: "Expenses | Parampara CRM",
};

export default function ExpensesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Operating Expenses"
        description="Track freight out, rent, utilities, job work, marketing, and salaries for net profitability."
      />
      <ExpensesManager />
    </div>
  );
}
