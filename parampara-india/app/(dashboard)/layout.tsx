import { requireCrmSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireCrmSession();
  if (!session) {
    redirect("/login");
  }

  return <>{children}</>;
}
