"use client";

import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import type { Facility } from "@/lib/api/departments-api";

type DepartmentsFiltersProps = {
  keyword: string;
  facilityId: string;
  facilities: Facility[];
  facilitiesLoading: boolean;
  facilityError: string | null;
  onKeywordChange: (value: string) => void;
  onFacilityChange: (value: string) => void;
  onReset: () => void;
};

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#DCE8E8] bg-[#F8FBFB] text-sm text-[#263B45] outline-none transition focus:border-[#397B8C] focus:bg-white focus:ring-2 focus:ring-[#397B8C]/10";

export function DepartmentsFilters({
  keyword,
  facilityId,
  facilities,
  facilitiesLoading,
  facilityError,
  onKeywordChange,
  onFacilityChange,
  onReset,
}: DepartmentsFiltersProps) {
  const hasFilters = Boolean(keyword || facilityId);

  return (
    <section
      aria-label="Tìm kiếm và lọc khoa/phòng"
      className="rounded-2xl border border-[#DCE8E8] bg-white p-4 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-5"
    >
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#263B45]">
        <SlidersHorizontal
          aria-hidden="true"
          size={16}
          className="text-[#397B8C]"
        />
        Tìm kiếm và bộ lọc
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(240px,1.4fr)_minmax(220px,1fr)_auto]">
        <label className="relative flex h-11 min-w-0 items-center">
          <Search
            aria-hidden="true"
            size={17}
            className="pointer-events-none absolute left-3 text-[#617780]"
          />
          <input
            type="search"
            aria-label="Tìm theo tên khoa/phòng"
            maxLength={150}
            placeholder="Tìm theo tên khoa/phòng..."
            value={keyword}
            onChange={(event) => onKeywordChange(event.target.value)}
            className={`${fieldClassName} bg-[#F8FBFB] pl-9 pr-3 placeholder:text-[#82949A]`}
          />
        </label>

        <label className="sr-only" htmlFor="department-facility-filter">
          Lọc theo cơ sở y tế
        </label>
        <select
          id="department-facility-filter"
          aria-label="Lọc theo cơ sở y tế"
          value={facilityId}
          onChange={(event) => onFacilityChange(event.target.value)}
          disabled={facilitiesLoading || Boolean(facilityError)}
          className={`${fieldClassName} px-3 disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <option value="">
            {facilitiesLoading ? "Đang tải cơ sở..." : "Tất cả cơ sở y tế"}
          </option>
          {facilities.map((facility) => (
            <option key={facility.id} value={facility.id}>
              {facility.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onReset}
          disabled={!hasFilters}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium text-[#617780] transition-colors hover:bg-[#F1F5F6] hover:text-[#285766] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw aria-hidden="true" size={15} />
          Xóa bộ lọc
        </button>
      </div>
      {facilityError && (
        <p role="status" className="mt-3 text-xs leading-5 text-[#9A5A44]">
          Không tải được danh sách cơ sở để lọc: {facilityError}
        </p>
      )}
    </section>
  );
}
