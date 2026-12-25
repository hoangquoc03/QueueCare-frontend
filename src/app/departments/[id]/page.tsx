import { DepartmentDetailPage } from "@/components/departments/department-detail-page";

export default async function DepartmentDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DepartmentDetailPage key={id} id={id} />;
}
