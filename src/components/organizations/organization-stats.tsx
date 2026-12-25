import { Building2 } from "lucide-react";
import { StatCard } from "@/components/shared";

export function OrganizationStats({
  totalActive,
  loading,
}: {
  totalActive: number | null;
  loading: boolean;
}) {
  return (
    <section
      aria-label="Thống kê tổ chức"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      <StatCard
        label="Tổng tổ chức đang hoạt động"
        value={totalActive?.toLocaleString("vi-VN") ?? "—"}
        icon={Building2}
        description="Tổng số ACTIVE từ Backend"
        loading={loading}
      />
    </section>
  );
}
