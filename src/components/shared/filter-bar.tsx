import { SlidersHorizontal } from "lucide-react";
import type { ReactNode } from "react";

type FilterBarProps = {
  children: ReactNode;
  title?: ReactNode;
  ariaLabel?: string;
  className?: string;
  contentClassName?: string;
};

export function FilterBar({
  children,
  title = "Tìm kiếm và bộ lọc",
  ariaLabel = "Tìm kiếm và bộ lọc",
  className = "",
  contentClassName = "",
}: FilterBarProps) {
  return (
    <section
      aria-label={ariaLabel}
      className={`rounded-2xl border border-[#DCE8E8] bg-white p-4 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-5 ${className}`}
    >
      {title && (
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#263B45]">
          <SlidersHorizontal
            aria-hidden="true"
            size={16}
            className="text-[#397B8C]"
          />
          {title}
        </div>
      )}
      <div className={contentClassName}>{children}</div>
    </section>
  );
}
