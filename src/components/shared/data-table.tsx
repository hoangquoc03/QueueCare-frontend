import type { ReactNode } from "react";

type DataTableProps = {
  children: ReactNode;
  className?: string;
  tableClassName?: string;
};

export function DataTable({
  children,
  className = "",
  tableClassName = "",
}: DataTableProps) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table
        className={`w-full border-collapse text-left ${tableClassName}`}
      >
        {children}
      </table>
    </div>
  );
}
