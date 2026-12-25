"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";

type ToastProps = {
  open: boolean;
  message: ReactNode;
  variant?: "success" | "error" | "info";
  onDismiss?: () => void;
  className?: string;
};

const variantStyles = {
  success: "border-[#ccebd9] bg-[#eff9f3] text-[#287d58]",
  error: "border-[#f1d8d8] bg-[#fff8f8] text-[#9A5A5A]",
  info: "border-[#d6e8e4] bg-[#f2faf7] text-[#456d68]",
} as const;

export function Toast({
  open,
  message,
  variant = "success",
  onDismiss,
  className = "",
}: ToastProps) {
  if (!open) return null;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${variantStyles[variant]} ${className}`}
    >
      <div>{message}</div>
      {onDismiss && (
        <button
          type="button"
          aria-label="Đóng thông báo"
          onClick={onDismiss}
          className="flex size-7 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-black/5"
        >
          <X aria-hidden="true" size={15} />
        </button>
      )}
    </div>
  );
}
