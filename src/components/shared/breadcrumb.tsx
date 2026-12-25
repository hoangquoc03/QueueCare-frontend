import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export type BreadcrumbItem = {
  label: ReactNode;
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
  className?: string;
};

export function Breadcrumb({ items, className = "" }: BreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 text-xs text-[#82949A] ${className}`}
    >
      {items.map((item, index) => {
        const isCurrent = index === items.length - 1;

        return (
          <span key={index} className="contents">
            {index > 0 && <ChevronRight aria-hidden="true" size={13} />}
            {item.href && !isCurrent ? (
              <Link
                href={item.href}
                className="transition-colors hover:text-[#397B8C]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isCurrent ? "page" : undefined}
                className={
                  isCurrent ? "font-medium text-[#397B8C]" : undefined
                }
              >
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
