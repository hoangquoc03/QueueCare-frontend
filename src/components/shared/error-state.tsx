import { AlertCircle, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";

type ErrorStateProps = {
  title: ReactNode;
  description: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  actions?: ReactNode;
  className?: string;
};

export function ErrorState({
  title,
  description,
  onRetry,
  retryLabel = "Thử lại",
  actions,
  className = "",
}: ErrorStateProps) {
  return (
    <section
      role="alert"
      className={`flex flex-col items-center rounded-2xl border border-[#DCE8E8] bg-white px-5 py-12 text-center shadow-[0_8px_24px_rgba(38,59,69,0.05)] ${className}`}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-[#fff0f1] text-[#d85f66]">
        <AlertCircle aria-hidden="true" size={21} />
      </span>
      <h2 className="mt-3 text-base font-semibold text-[#263B45]">{title}</h2>
      <div className="mt-1 max-w-lg text-sm leading-6 text-[#617780]">
        {description}
      </div>
      {(onRetry || actions) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#397B8C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#2F6878]"
            >
              <RefreshCw aria-hidden="true" size={15} />
              {retryLabel}
            </button>
          )}
          {actions}
        </div>
      )}
    </section>
  );
}
