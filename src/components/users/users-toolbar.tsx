"use client";

import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import type {
  UserRole,
  UserScope,
  UserStatus,
} from "@/lib/mock-data/users";

export type UserFilters = {
  search: string;
  role: UserRole | "ALL";
  scope: UserScope | "ALL";
  status: UserStatus | "ALL";
};

type UsersToolbarProps = {
  filters: UserFilters;
  onChange: (filters: UserFilters) => void;
  onReset: () => void;
};

const selectClassName =
  "h-10 w-full appearance-none rounded-xl border border-[#e8eaf1] bg-white px-3 text-sm text-foreground outline-none transition focus:border-[#aeb9f5] focus:ring-2 focus:ring-[#6478e8]/10";

export function UsersToolbar({
  filters,
  onChange,
  onReset,
}: UsersToolbarProps) {
  const updateFilter = <K extends keyof UserFilters>(
    key: K,
    value: UserFilters[K],
  ) => onChange({ ...filters, [key]: value });

  const hasFilters =
    filters.search !== "" ||
    filters.role !== "ALL" ||
    filters.scope !== "ALL" ||
    filters.status !== "ALL";

  return (
    <section
      aria-label="Tìm kiếm và lọc người dùng"
      className="rounded-2xl border border-white/80 bg-white p-4 shadow-[0_8px_24px_rgba(37,42,58,0.045)] sm:p-5"
    >
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
        <SlidersHorizontal
          aria-hidden="true"
          size={16}
          className="text-primary"
        />
        Tìm kiếm và bộ lọc
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1.5fr)_repeat(3,minmax(145px,1fr))_auto]">
        <label className="relative flex h-10 min-w-0 items-center">
          <Search
            aria-hidden="true"
            size={17}
            className="pointer-events-none absolute left-3 text-secondary"
          />
          <input
            type="search"
            aria-label="Tìm theo tên, email hoặc số điện thoại"
            placeholder="Tên, email hoặc số điện thoại..."
            value={filters.search}
            onChange={(event) => updateFilter("search", event.target.value)}
            className="h-full w-full rounded-xl border border-[#e8eaf1] bg-[#fafbfc] pl-9 pr-3 text-sm text-foreground outline-none transition placeholder:text-[#a3a9b6] focus:border-[#aeb9f5] focus:bg-white focus:ring-2 focus:ring-[#6478e8]/10"
          />
        </label>

        <label className="sr-only" htmlFor="users-role-filter">
          Lọc theo vai trò
        </label>
        <select
          id="users-role-filter"
          aria-label="Lọc theo vai trò"
          value={filters.role}
          onChange={(event) =>
            updateFilter("role", event.target.value as UserFilters["role"])
          }
          className={selectClassName}
        >
          <option value="ALL">Tất cả vai trò</option>
          <option value="ROLE_USER">ROLE_USER</option>
          <option value="ROLE_ADMIN">ROLE_ADMIN</option>
        </select>

        <select
          aria-label="Lọc theo trạng thái"
          value={filters.status}
          onChange={(event) =>
            updateFilter("status", event.target.value as UserFilters["status"])
          }
          className={selectClassName}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>

        <select
          aria-label="Lọc theo phạm vi quản lý"
          value={filters.scope}
          onChange={(event) =>
            updateFilter("scope", event.target.value as UserFilters["scope"])
          }
          className={selectClassName}
        >
          <option value="ALL">Tất cả phạm vi</option>
          <option value="SYSTEM">SYSTEM</option>
          <option value="ORGANIZATION">ORGANIZATION</option>
          <option value="FACILITY">FACILITY</option>
        </select>

        <button
          type="button"
          onClick={onReset}
          disabled={!hasFilters}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium text-secondary transition-colors hover:bg-[#f3f5f9] hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45 sm:col-span-2 xl:col-span-1"
        >
          <RotateCcw aria-hidden="true" size={15} />
          Xóa bộ lọc
        </button>
      </div>
    </section>
  );
}
