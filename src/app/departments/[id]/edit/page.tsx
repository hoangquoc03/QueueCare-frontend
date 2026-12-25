import { EditDepartmentPage } from "@/components/departments/edit-department-page";

export default async function EditDepartmentRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditDepartmentPage key={id} id={id} />;
}
