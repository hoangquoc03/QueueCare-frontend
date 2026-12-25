import type { ReactNode } from "react";

type FormActionsProps = {
  children: ReactNode;
  className?: string;
};

export function FormActions({ children, className = "" }: FormActionsProps) {
  return (
    <div
      className={`flex flex-col-reverse gap-2 border-t border-[#EDF2F2] px-5 py-4 sm:flex-row sm:justify-end sm:px-7 ${className}`}
    >
      {children}
    </div>
  );
}
