import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type FormSectionProps = {
  title: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
};

export function FormSection({
  title,
  description,
  icon: Icon,
  children,
  className = "",
  contentClassName = "",
}: FormSectionProps) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-[#DCE8E8] bg-white shadow-[0_8px_24px_rgba(38,59,69,0.05)] ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-[#EDF2F2] px-5 py-4 sm:px-7">
        {Icon && (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#DDEFEA] text-[#397B8C]">
            <Icon aria-hidden="true" size={19} />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#263B45]">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-[#617780]">{description}</p>
          )}
        </div>
      </div>
      <div className={`px-5 py-5 sm:px-7 sm:py-6 ${contentClassName}`}>
        {children}
      </div>
    </section>
  );
}
