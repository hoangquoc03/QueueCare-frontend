"use client";

import { CalendarDays, ChevronDown } from "lucide-react";
import {
  dashboardPeriods,
  type DashboardPeriod,
} from "@/lib/mock-data/dashboard";

type DashboardWelcomeProps = {
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
};

export function DashboardWelcome({
  period,
  onPeriodChange,
}: DashboardWelcomeProps) {
  return (
    <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="text-sm font-medium text-primary">Chào buổi sáng 👋</p>
        <h1 className="mt-1 text-[26px] font-semibold tracking-tight text-foreground sm:text-[30px]">
          Tổng quan hệ thống
        </h1>
        <p className="mt-1 text-sm text-secondary sm:text-[15px]">
          Theo dõi hoạt động bệnh viện trong một giao diện tổng quan.
        </p>
      </div>
      <label className="relative flex h-10 w-full items-center sm:w-auto">
        <CalendarDays
          aria-hidden="true"
          size={17}
          className="pointer-events-none absolute left-3 text-secondary"
        />
        <select
          aria-label="Lọc dữ liệu theo thời gian"
          value={period}
          onChange={(event) =>
            onPeriodChange(event.target.value as DashboardPeriod)
          }
          className="h-full w-full appearance-none rounded-xl border border-[#e8eaf1] bg-white pl-10 pr-10 text-sm font-medium text-foreground shadow-[0_4px_14px_rgba(37,42,58,0.04)] outline-none transition focus:border-[#aeb9f5] focus:ring-2 focus:ring-[#6478e8]/10 sm:w-[170px]"
        >
          {dashboardPeriods.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          size={15}
          className="pointer-events-none absolute right-3 text-secondary"
        />
      </label>
    </section>
  );
}
