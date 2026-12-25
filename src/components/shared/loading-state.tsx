import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

type LoadingStateProps = {
  label?: string;
  children?: ReactNode;
  className?: string;
};

export function LoadingState({
  label = "Đang tải dữ liệu...",
  children,
  className = "",
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
      className={className}
    >
      {children ?? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#DCE8E8] bg-white px-5 py-12 text-sm text-[#617780] shadow-[0_8px_24px_rgba(38,59,69,0.05)]">
          <LoaderCircle
            aria-hidden="true"
            size={17}
            className="animate-spin text-[#397B8C]"
          />
          {label}
        </div>
      )}
    </div>
  );
}
