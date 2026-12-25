import { FacilityDetailPage } from "@/components/facilities/facility-detail-page";

export default async function FacilityDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <FacilityDetailPage key={id} id={id} />;
}
