import type { ReactNode } from "react";

export type FormFieldControlProps = {
  id: string;
  required: boolean;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
};

type FormFieldProps = {
  id: string;
  label: ReactNode;
  children: (controlProps: FormFieldControlProps) => ReactNode;
  required?: boolean;
  error?: string;
  helperText?: ReactNode;
  className?: string;
};

export function FormField({
  id,
  label,
  children,
  required = false,
  error,
  helperText,
  className = "",
}: FormFieldProps) {
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [helperId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`min-w-0 ${className}`}>
      <label
        htmlFor={id}
        className="text-xs font-semibold text-[#263B45]"
      >
        {label}{" "}
        {required && <span className="text-[#d85f66]">*</span>}
      </label>
      <div className="mt-1.5">
        {children({
          id,
          required,
          "aria-invalid": Boolean(error),
          "aria-describedby": describedBy,
        })}
      </div>
      {helperText && (
        <p id={helperId} className="mt-1.5 text-xs leading-5 text-[#617780]">
          {helperText}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-xs leading-5 text-[#B94B55]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
