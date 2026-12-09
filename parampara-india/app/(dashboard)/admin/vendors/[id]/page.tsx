import { VendorDetail } from "@/features/vendors/components/vendor-detail";

export const metadata = {
  title: "Vendor Details | Parampara CRM",
};

export default async function VendorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VendorDetail vendorId={id} />;
}
