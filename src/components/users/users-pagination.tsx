"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

type UsersPaginationProps = {
  totalUsers: number;
  page: number;
  pageSize: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

export function UsersPagination({
  totalUsers,
  page,
  pageSize,
  pageCount,
  onPageChange,
  onPageSizeChange,
}: UsersPaginationProps) {
  const firstItem = totalUsers === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, totalUsers);

  return (
    <div className="flex flex-col gap-3 border-t border-[#f0f1f5] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-secondary">
        <span>
          Hiển thị{" "}
          <span className="font-semibold text-foreground">
            {firstItem}–{lastItem}
          </span>{" "}
          trong{" "}
          <span className="font-semibold text-foreground">{totalUsers}</span>{" "}
          người dùng
        </span>
        <label className="flex items-center gap-2">
          <span>Số dòng</span>
          <select
            aria-label="Số người dùng mỗi trang"
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="h-8 rounded-lg border border-[#e8eaf1] bg-white px-2 text-xs text-foreground outline-none focus:border-[#aeb9f5]"
          >
            {[5, 10, 15].map((size) => (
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
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e8eaf1] bg-white px-3 text-xs font-medium text-secondary transition-colors hover:bg-[#f7f8fc] hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft aria-hidden="true" size={15} />
          <span>Trước</span>
        </button>
        <span aria-live="polite" className="text-xs text-secondary">
          Trang <span className="font-semibold text-foreground">{page}</span> /{" "}
          <span className="font-semibold text-foreground">{pageCount}</span>
        </span>
        <button
          type="button"
          aria-label="Trang tiếp theo"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e8eaf1] bg-white px-3 text-xs font-medium text-secondary transition-colors hover:bg-[#f7f8fc] hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Tiếp</span>
          <ChevronRight aria-hidden="true" size={15} />
        </button>
      </div>
    </div>
  );
}
