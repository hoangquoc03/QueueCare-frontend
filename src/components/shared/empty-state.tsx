import { Inbox } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = {
  title: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center px-6 py-14 text-center ${className}`}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-[#E4EDF6] text-[#397B8C]">
        <Icon aria-hidden="true" size={21} />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-[#263B45]">{title}</h3>
      {description && (
        <div className="mt-1 max-w-md text-xs leading-5 text-[#617780]">
          {description}
        </div>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
