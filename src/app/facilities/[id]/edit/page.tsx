import { EditFacilityPage } from "@/components/facilities/edit-facility-page";

export default async function EditFacilityRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditFacilityPage key={id} id={id} />;
}
