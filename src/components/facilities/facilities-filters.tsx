"use client";

import { RotateCcw } from "lucide-react";
import { FilterBar, SearchInput } from "@/components/shared";

type FacilitiesFiltersProps = {
  keyword: string;
  address: string;
  onKeywordChange: (value: string) => void;
  onAddressChange: (value: string) => void;
  onReset: () => void;
};

export function FacilitiesFilters({
  keyword,
  address,
  onKeywordChange,
  onAddressChange,
  onReset,
}: FacilitiesFiltersProps) {
  const hasFilters = Boolean(keyword.trim() || address.trim());

  return (
    <FilterBar
      ariaLabel="Tìm kiếm và lọc cơ sở y tế"
      contentClassName="grid grid-cols-1 gap-3 md:grid-cols-[minmax(220px,1fr)_minmax(220px,1fr)_auto]"
    >
      <SearchInput
        label="Tìm theo tên cơ sở hoặc từ khóa"
        maxLength={200}
        placeholder="Tìm theo tên cơ sở..."
        value={keyword}
        onChange={onKeywordChange}
      />
      <SearchInput
        label="Lọc theo địa chỉ"
        maxLength={250}
        placeholder="Lọc theo địa chỉ..."
        value={address}
        onChange={onAddressChange}
      />
      <button
        type="button"
        onClick={onReset}
        disabled={!hasFilters}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium text-[#617780] transition-colors hover:bg-[#F1F5F6] hover:text-[#285766] disabled:cursor-not-allowed disabled:opacity-45"
      >
        <RotateCcw aria-hidden="true" size={15} />
        Xóa bộ lọc
      </button>
    </FilterBar>
  );
}
