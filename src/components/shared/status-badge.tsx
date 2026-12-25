export type RecordStatus = "ACTIVE" | "INACTIVE";

type StatusBadgeProps = {
  status: RecordStatus;
  activeLabel?: string;
  inactiveLabel?: string;
  className?: string;
};

export function StatusBadge({
  status,
  activeLabel = "Đang hoạt động",
  inactiveLabel = "Ngừng hoạt động",
  className = "",
}: StatusBadgeProps) {
  const isActive = status === "ACTIVE";

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        isActive ? "bg-[#eaf7f0] text-[#298c63]" : "bg-[#fff0f1] text-[#d85f66]"
      } ${className}`}
    >
      {isActive ? activeLabel : inactiveLabel}
    </span>
  );
}
