"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

type DepartmentsPaginationProps = {
  page: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

export function DepartmentsPagination({
  page,
  pageSize,
  totalElements,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: DepartmentsPaginationProps) {
  const pageCount = Math.max(totalPages, 1);
  const firstItem =
    totalElements === 0 ? 0 : page * pageSize + 1;
  const lastItem = Math.min((page + 1) * pageSize, totalElements);

  return (
    <div className="flex flex-col gap-3 border-t border-[#EDF2F2] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#617780]">
        <span>
          Hiển thị{" "}
          <span className="font-semibold text-[#263B45]">
            {firstItem}–{lastItem}
          </span>{" "}
          trong{" "}
          <span className="font-semibold text-[#263B45]">
            {totalElements.toLocaleString("vi-VN")}
          </span>{" "}
          kết quả
        </span>
        <label className="flex items-center gap-2">
          <span>Số dòng</span>
          <select
            aria-label="Số khoa/phòng mỗi trang"
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="h-8 rounded-lg border border-[#DCE8E8] bg-white px-2 text-xs text-[#263B45] outline-none focus:border-[#397B8C]"
          >
            {[10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <button
          type="button"
          aria-label="Trang trước"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE8E8] bg-white px-3 text-xs font-medium text-[#617780] transition-colors hover:bg-[#F1F5F6] hover:text-[#285766] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft aria-hidden="true" size={15} />
          <span>Trước</span>
        </button>
        <span aria-live="polite" className="text-xs text-[#617780]">
          Trang{" "}
          <span className="font-semibold text-[#263B45]">{page + 1}</span> /{" "}
          <span className="font-semibold text-[#263B45]">{pageCount}</span>
        </span>
        <button
          type="button"
          aria-label="Trang tiếp theo"
          disabled={page + 1 >= pageCount}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE8E8] bg-white px-3 text-xs font-medium text-[#617780] transition-colors hover:bg-[#F1F5F6] hover:text-[#285766] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Tiếp</span>
          <ChevronRight aria-hidden="true" size={15} />
        </button>
      </div>
    </div>
  );
}
