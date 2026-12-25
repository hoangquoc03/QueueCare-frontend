"use client";

import { RotateCcw } from "lucide-react";
import { FilterBar, SearchInput } from "@/components/shared";

type OrganizationsFiltersProps = {
  keyword: string;
  onKeywordChange: (value: string) => void;
  onReset: () => void;
};

export function OrganizationsFilters({
  keyword,
  onKeywordChange,
  onReset,
}: OrganizationsFiltersProps) {
  const hasFilters = Boolean(keyword.trim());

  return (
    <FilterBar
      aria-label="Tìm kiếm tổ chức"
      contentClassName="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(240px,1fr)_auto]"
    >
      <SearchInput
        label="Tìm theo tên tổ chức"
        maxLength={150}
        placeholder="Tìm theo tên tổ chức..."
        value={keyword}
        onChange={onKeywordChange}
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
