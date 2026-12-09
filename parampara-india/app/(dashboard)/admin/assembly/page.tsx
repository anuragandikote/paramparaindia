import { PageHeader } from "@/components/common/page-header";
import { AssemblyManager } from "@/features/assembly/components/assembly-manager";

export const metadata = {
  title: "Assembly | Parampara CRM",
};

export default function AssemblyPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Stove Assembly & Production"
        description="Assemble finished wood gasifier stoves from raw components, track labor & overhead, and compute unit manufacturing cost."
      />
      <AssemblyManager />
    </div>
  );
}
