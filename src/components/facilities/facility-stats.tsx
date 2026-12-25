import { Hospital } from "lucide-react";
import { StatCard } from "@/components/shared";

export function FacilityStats({
  totalActive,
  loading,
}: {
  totalActive: number | null;
  loading: boolean;
}) {
  return (
    <section
      aria-label="Thống kê cơ sở y tế"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      <StatCard
        label="Tổng cơ sở đang hoạt động"
        value={totalActive?.toLocaleString("vi-VN") ?? "—"}
        icon={Hospital}
        description="Tổng số ACTIVE từ Backend"
        loading={loading}
      />
    </section>
  );
}
