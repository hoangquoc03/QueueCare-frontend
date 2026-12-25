import { Building2 } from "lucide-react";
import { StatCard } from "@/components/shared";

export function DepartmentStats({
  totalActive,
  loading,
}: {
  totalActive: number | null;
  loading: boolean;
}) {
  return (
    <section
      aria-label="Thống kê khoa/phòng"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      <StatCard
        label="Khoa/phòng đang hoạt động"
        value={totalActive?.toLocaleString("vi-VN") ?? "—"}
        icon={Building2}
        description="Tổng từ phân trang backend"
        loading={loading}
      />
    </section>
  );
}
