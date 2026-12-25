"use client";

import { AlertCircle, CircleOff, LoaderCircle } from "lucide-react";
import { useId } from "react";
import type { ReactNode } from "react";

type ConfirmDialogProps = {
  open: boolean;
  title: ReactNode;
  description: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
  cancelLabel?: string;
  confirmLabel?: string;
  loading?: boolean;
  error?: ReactNode;
  tone?: "danger" | "primary";
};

export function ConfirmDialog({
  open,
  title,
  description,
  onCancel,
  onConfirm,
  cancelLabel = "Hủy",
  confirmLabel = "Xác nhận",
  loading = false,
  error,
  tone = "danger",
}: ConfirmDialogProps) {
  const id = useId();

  if (!open) return null;

  const confirmClassName =
    tone === "danger"
      ? "bg-[#B95D45] hover:bg-[#A64F3A]"
      : "bg-[#397B8C] hover:bg-[#2F6878]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#263B45]/40 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        className="w-full max-w-[480px] rounded-2xl border border-[#DCE8E8] bg-white p-5 shadow-[0_20px_60px_rgba(38,59,69,0.2)] sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fff0e8] text-[#c66b43]">
            <CircleOff aria-hidden="true" size={19} />
          </span>
          <div className="min-w-0">
            <h2
              id={`${id}-title`}
              className="text-base font-semibold text-[#263B45]"
            >
              {title}
            </h2>
            <div
              id={`${id}-description`}
              className="mt-2 text-sm leading-6 text-[#617780]"
            >
              {description}
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-[#f1d8d8] bg-[#fff8f8] px-3 py-2.5 text-sm leading-5 text-[#9A5A5A]"
          >
            <AlertCircle
              aria-hidden="true"
              size={17}
              className="mt-0.5 shrink-0"
            />
            <div>{error}</div>
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-medium text-[#617780] transition-colors hover:bg-[#F1F5F6] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${confirmClassName}`}
          >
            {loading ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  size={16}
                  className="animate-spin"
                />
                Đang xử lý...
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
