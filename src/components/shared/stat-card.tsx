import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type StatCardProps = {
  label: ReactNode;
  value: ReactNode;
  icon?: LucideIcon;
  description?: ReactNode;
  loading?: boolean;
  className?: string;
};

export function StatCard({
  label,
  value,
  icon: Icon,
  description,
  loading = false,
  className = "",
}: StatCardProps) {
  return (
    <article
      aria-busy={loading}
      className={`flex min-w-0 items-center gap-3 rounded-2xl border border-[#DCE8E8] bg-white p-4 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-5 ${className}`}
    >
      {Icon && (
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#DDEFEA] text-[#397B8C]">
          <Icon aria-hidden="true" size={20} strokeWidth={1.8} />
        </span>
      )}
      <div className="min-w-0">
        <p className="text-[22px] font-semibold leading-none text-[#263B45]">
          {loading ? (
            <span
              aria-label="Đang tải"
              className="inline-block h-6 w-12 animate-pulse rounded bg-[#DDEFEA]"
            />
          ) : (
            value
          )}
        </p>
        <p className="mt-1 text-sm font-medium text-[#263B45]">{label}</p>
        {description && (
          <p className="mt-1 text-[11px] text-[#617780]">{description}</p>
        )}
      </div>
    </article>
  );
}
