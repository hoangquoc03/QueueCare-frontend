import { EditOrganizationPage } from "@/components/organizations/edit-organization-page";

export default async function EditOrganizationRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditOrganizationPage key={id} id={id} />;
}
