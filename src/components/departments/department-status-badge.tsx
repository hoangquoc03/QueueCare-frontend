import type { DepartmentStatus } from "@/lib/api/departments-api";
import { StatusBadge } from "@/components/shared";

export function DepartmentStatusBadge({
  status,
}: {
  status: DepartmentStatus;
}) {
  return <StatusBadge status={status} />;
}
