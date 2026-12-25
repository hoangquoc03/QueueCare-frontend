import type { FacilityStatus } from "@/lib/api/facilities-api";
import { StatusBadge } from "@/components/shared";

export function FacilityStatusBadge({ status }: { status: FacilityStatus }) {
  return <StatusBadge status={status} />;
}
