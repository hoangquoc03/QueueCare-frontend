"use client";

import { ChevronDown, Search, X } from "lucide-react";
import type { HospitalFacilityType } from "@/lib/mock-data/hospitals";

type HospitalFiltersProps = {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  province: string;
  onProvinceChange: (value: string) => void;
  district: string;
  onDistrictChange: (value: string) => void;
  specialty: string;
  onSpecialtyChange: (value: string) => void;
  facilityType: string;
  onFacilityTypeChange: (value: string) => void;
  provinces: string[];
  districts: string[];
  specialties: string[];
  facilityTypes: readonly HospitalFacilityType[];
  hasActiveFilters: boolean;
  onReset: () => void;
};

function FilterSelect({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label htmlFor={id} className="block min-w-0">
      <span className="mb-1.5 block pl-1 text-[11px] font-medium text-[#405B65]">
        {label}
      </span>
      <span className="relative block">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="patient-soft-inset h-11 w-full appearance-none rounded-full px-3.5 pr-9 text-xs text-[#617780] outline-none transition hover:border-[var(--patient-primary)]/30 focus:border-[var(--patient-primary)] focus:ring-2 focus:ring-[var(--patient-primary)]/15"
        >
          <option value="">Tất cả</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          size={15}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--patient-primary)]"
        />
      </span>
    </label>
  );
}

export function HospitalFilters({
  searchQuery,
  onSearchQueryChange,
  province,
  onProvinceChange,
  district,
  onDistrictChange,
  specialty,
  onSpecialtyChange,
  facilityType,
  onFacilityTypeChange,
  provinces,
  districts,
  specialties,
  facilityTypes,
  hasActiveFilters,
  onReset,
}: HospitalFiltersProps) {
  return (
    <section
      aria-label="Tìm kiếm và lọc bệnh viện"
      className="patient-soft-raised rounded-[22px] p-4 sm:rounded-[24px] sm:p-5 lg:p-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <label
          htmlFor="hospital-search"
          className="patient-soft-inset flex h-11 items-center gap-2.5 rounded-full px-3.5 sm:col-span-2 2xl:col-span-4"
        >
          <Search
            aria-hidden="true"
            size={17}
            className="shrink-0 text-[var(--patient-primary)]"
          />
          <input
            id="hospital-search"
            type="search"
            aria-label="Tìm tên cơ sở, địa chỉ, chuyên khoa hoặc dịch vụ"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Tìm cơ sở, chuyên khoa, dịch vụ..."
            className="min-w-0 flex-1 bg-transparent text-xs text-[#617780] outline-none placeholder:text-[#82949A] focus:ring-0 sm:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Xóa nội dung tìm kiếm"
              onClick={() => onSearchQueryChange("")}
              className="flex size-7 shrink-0 items-center justify-center rounded-full text-[var(--patient-secondary-text)] transition hover:bg-white/70 hover:text-[var(--patient-deep-teal)]"
            >
              <X aria-hidden="true" size={14} />
            </button>
          )}
        </label>

        <FilterSelect
          id="hospital-province"
          label="Tỉnh / thành phố"
          value={province}
          options={provinces}
          onChange={onProvinceChange}
        />
        <FilterSelect
          id="hospital-district"
          label="Quận / huyện"
          value={district}
          options={districts}
          onChange={onDistrictChange}
        />
        <FilterSelect
          id="hospital-specialty"
          label="Chuyên khoa"
          value={specialty}
          options={specialties}
          onChange={onSpecialtyChange}
        />
        <FilterSelect
          id="hospital-facility-type"
          label="Loại cơ sở y tế"
          value={facilityType}
          options={[...facilityTypes]}
          onChange={onFacilityTypeChange}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--patient-border)] pt-3">
        <p className="text-[10px] leading-4 text-[#617780]">
          Bộ lọc kết hợp để giúp bạn tìm cơ sở phù hợp hơn.
        </p>
        <button
          type="button"
          onClick={onReset}
          disabled={!hasActiveFilters}
          className="patient-soft-press inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[var(--patient-primary)] transition hover:bg-[var(--patient-mint)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <X aria-hidden="true" size={14} />
          Xóa bộ lọc
        </button>
      </div>
    </section>
  );
}
