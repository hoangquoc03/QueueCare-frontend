import type { DepartmentStatus } from "@/lib/api/departments-api";

export function DepartmentStatusBadge({
  status,
}: {
  status: DepartmentStatus;
}) {
  const isActive = status === "ACTIVE";

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        isActive
          ? "bg-[#eaf7f0] text-[#298c63]"
          : "bg-[#fff0f1] text-[#d85f66]"
      }`}
    >
      {isActive ? "Đang hoạt động" : "Ngừng hoạt động"}
    </span>
  );
}
