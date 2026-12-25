"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertCircle, ChevronRight, Plus, RefreshCw } from "lucide-react";
import { ApiClientError } from "@/lib/api/api-client";
import {
  getOrganizations,
  type Organization,
  type OrganizationPageResponse,
} from "@/lib/api/organizations-api";
import { OrganizationStats } from "@/components/organizations/organization-stats";
import { OrganizationsFilters } from "@/components/organizations/organizations-filters";
import { OrganizationsPagination } from "@/components/organizations/organizations-pagination";
import { OrganizationsTable } from "@/components/organizations/organizations-table";

function errorMessage(error: unknown) {
  return error instanceof ApiClientError
    ? error.message
    : "Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại.";
}

function TableCardSkeleton() {
  return (
    <div className="space-y-3 p-5" aria-label="Đang tải dữ liệu">
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className="h-10 animate-pulse rounded-lg bg-[#E4EDF6]"
        />
      ))}
    </div>
  );
}

export function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [listError, setListError] = useState<string | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [totalActive, setTotalActive] = useState<number | null>(null);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const sort = "name,asc" as const;
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setAppliedKeyword(keyword.trim());
      setPage(0);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [keyword]);

  useEffect(() => {
    let active = true;
    getOrganizations({ page: 0, size: 1, sort })
      .then((response) => {
        if (!active) return;
        setTotalActive(response.data.totalElements);
        setStatsError(null);
      })
      .catch((error: unknown) => {
        if (active) setStatsError(errorMessage(error));
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryKey, sort]);

  useEffect(() => {
    let active = true;
    getOrganizations({
      keyword: appliedKeyword || undefined,
      page,
      size: pageSize,
      sort,
    })
      .then((response) => {
        if (!active) return;
        const result: OrganizationPageResponse = response.data;
        if (result.totalPages > 0 && page >= result.totalPages) {
          setPage(result.totalPages - 1);
          return;
        }
        if (result.totalPages === 0 && page !== 0) {
          setPage(0);
          return;
        }
        setOrganizations(result.content);
        setTotalElements(result.totalElements);
        setTotalPages(result.totalPages);
        setListError(null);
      })
      .catch((error: unknown) => {
        if (active) setListError(errorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [appliedKeyword, page, pageSize, retryKey, sort]);

  function resetFilters() {
    setLoading(true);
    setListError(null);
    setKeyword("");
    setAppliedKeyword("");
    setPage(0);
  }

  function retry() {
    setStatsLoading(true);
    setStatsError(null);
    setLoading(true);
    setListError(null);
    setRetryKey((current) => current + 1);
  }

  return (
    <div className="space-y-5 pb-8">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#82949A]"
      >
        <Link
          href="/dashboard"
          className="transition-colors hover:text-[#397B8C]"
        >
          Dashboard
        </Link>
        <ChevronRight aria-hidden="true" size={13} />
        <span>Quản trị hệ thống</span>
        <ChevronRight aria-hidden="true" size={13} />
        <span aria-current="page" className="font-medium text-[#397B8C]">
          Tổ chức
        </span>
      </nav>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#397B8C]">
            Quản trị hệ thống
          </p>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#263B45] sm:text-[26px]">
            Quản lý Tổ chức
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[#617780]">
            Quản lý các tổ chức và đơn vị vận hành trong hệ thống QUEUECARE.
          </p>
        </div>
        <Link
          href="/organizations/new"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#397B8C] px-4 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(57,123,140,0.18)] transition-colors hover:bg-[#2F6878] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#397B8C]"
        >
          <Plus aria-hidden="true" size={17} />
          Thêm tổ chức
        </Link>
      </header>

      <OrganizationStats totalActive={totalActive} loading={statsLoading} />
      {statsError && (
        <p role="status" className="-mt-3 text-xs text-[#9A5A44]">
          Không tải được thống kê tổng số tổ chức đang hoạt động: {statsError}
        </p>
      )}

      <div className="flex items-start gap-2 rounded-xl border border-[#d6e8e4] bg-[#f2faf7] px-4 py-3 text-xs leading-5 text-[#456d68]">
        <AlertCircle
          aria-hidden="true"
          size={16}
          className="mt-0.5 shrink-0"
        />
        <p>
          API danh sách hiện chỉ trả về tổ chức ACTIVE. Thống kê và danh sách
          phản ánh dữ liệu đang hoạt động; không có bộ lọc INACTIVE trong
          contract hiện tại.
        </p>
      </div>

      <OrganizationsFilters
        keyword={keyword}
        onKeywordChange={(value) => {
          setLoading(true);
          setListError(null);
          setKeyword(value);
        }}
        onReset={resetFilters}
      />

      <section className="overflow-hidden rounded-2xl border border-[#DCE8E8] bg-white shadow-[0_8px_24px_rgba(38,59,69,0.05)]">
        <div className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-[#263B45]">
              Danh sách tổ chức
            </h2>
            <p className="mt-1 text-xs text-[#617780]">
              {loading
                ? "Đang tải dữ liệu..."
                : `${totalElements.toLocaleString("vi-VN")} kết quả ACTIVE`}
            </p>
          </div>
          <button
            type="button"
            onClick={retry}
            disabled={loading}
            className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-lg px-3 text-xs font-medium text-[#397B8C] transition-colors hover:bg-[#F1F5F6] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              aria-hidden="true"
              size={14}
              className={loading ? "animate-spin" : undefined}
            />
            Tải lại
          </button>
        </div>

        {listError ? (
          <div
            role="alert"
            className="flex flex-col items-center border-t border-[#EDF2F2] px-5 py-12 text-center"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-[#fff0f1] text-[#d85f66]">
              <AlertCircle aria-hidden="true" size={20} />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-[#263B45]">
              Không thể tải danh sách tổ chức
            </h3>
            <p className="mt-1 max-w-lg text-xs leading-5 text-[#617780]">
              {listError}
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#397B8C] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#2F6878]"
            >
              <RefreshCw aria-hidden="true" size={14} />
              Thử lại
            </button>
          </div>
        ) : loading && organizations.length === 0 ? (
          <TableCardSkeleton />
        ) : (
          <OrganizationsTable
            organizations={organizations}
            page={page}
            pageSize={pageSize}
            loading={loading}
            keyword={appliedKeyword}
          />
        )}

        {!listError && (
          <OrganizationsPagination
            page={page}
            pageSize={pageSize}
            totalElements={totalElements}
            totalPages={totalPages}
            onPageChange={(nextPage) => {
              setLoading(true);
              setListError(null);
              setPage(nextPage);
            }}
            onPageSizeChange={(size) => {
              setLoading(true);
              setListError(null);
              setPageSize(size);
              setPage(0);
            }}
          />
        )}
      </section>
    </div>
  );
}
