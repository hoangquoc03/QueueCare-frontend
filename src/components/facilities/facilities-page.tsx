"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Plus, RefreshCw } from "lucide-react";
import { ApiClientError } from "@/lib/api/api-client";
import {
  Breadcrumb,
  ErrorState,
  LoadingState,
  PageContainer,
  PageHeader,
  Toast,
} from "@/components/shared";
import {
  getFacilities,
  type Facility,
  type FacilityPageResponse,
} from "@/lib/api/facilities-api";
import {
  getAllActiveOrganizations,
  type Organization,
} from "@/lib/api/organizations-api";
import { FacilitiesFilters } from "@/components/facilities/facilities-filters";
import { FacilitiesPagination } from "@/components/facilities/facilities-pagination";
import { FacilityStats } from "@/components/facilities/facility-stats";
import { FacilitiesTable } from "@/components/facilities/facilities-table";

function errorMessage(error: unknown) {
  return error instanceof ApiClientError
    ? error.message
    : "Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại.";
}

function TableSkeleton() {
  return (
    <div className="space-y-3 p-5" aria-label="Đang tải danh sách cơ sở y tế">
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className="h-10 animate-pulse rounded-lg bg-[#E4EDF6]"
        />
      ))}
    </div>
  );
}

export function FacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [organizationError, setOrganizationError] = useState<string | null>(
    null,
  );
  const [listError, setListError] = useState<string | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [organizationsLoading, setOrganizationsLoading] = useState(true);
  const [totalActive, setTotalActive] = useState<number | null>(null);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [address, setAddress] = useState("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [appliedAddress, setAppliedAddress] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const sort = "name,asc" as const;
  const [retryKey, setRetryKey] = useState(0);
  const [successMessage, setSuccessMessage] = useState("");

  const organizationsById = useMemo(
    () =>
      new Map(
        organizations
          .filter((organization) => organization.status === "ACTIVE")
          .map((organization) => [organization.id, organization.name]),
      ),
    [organizations],
  );

  useEffect(() => {
    const notice = new URLSearchParams(window.location.search).get("notice");
    if (notice === "facility-deactivated") {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete("notice");
      window.history.replaceState({}, "", nextUrl);
      window.setTimeout(
        () => setSuccessMessage("Ngừng hoạt động cơ sở y tế thành công."),
        0,
      );
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setAppliedKeyword(keyword.trim());
      setAppliedAddress(address.trim());
      setPage(0);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [address, keyword]);

  useEffect(() => {
    let active = true;
    getAllActiveOrganizations()
      .then((result) => {
        if (!active) return;
        setOrganizations(result);
        setOrganizationError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setOrganizations([]);
        setOrganizationError(errorMessage(error));
      })
      .finally(() => {
        if (active) setOrganizationsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryKey]);

  useEffect(() => {
    let active = true;
    getFacilities({ page: 0, size: 1, sort })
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
    getFacilities({
      keyword: appliedKeyword || undefined,
      address: appliedAddress || undefined,
      page,
      size: pageSize,
      sort,
    })
      .then((response) => {
        if (!active) return;
        const result: FacilityPageResponse = response.data;
        if (result.totalPages > 0 && page >= result.totalPages) {
          setPage(result.totalPages - 1);
          return;
        }
        if (result.totalPages === 0 && page !== 0) {
          setPage(0);
          return;
        }
        setFacilities(result.content);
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
  }, [appliedAddress, appliedKeyword, page, pageSize, retryKey, sort]);

  function resetFilters() {
    setLoading(true);
    setListError(null);
    setKeyword("");
    setAddress("");
    setAppliedKeyword("");
    setAppliedAddress("");
    setPage(0);
  }

  function retry() {
    setLoading(true);
    setStatsLoading(true);
    setOrganizationsLoading(true);
    setListError(null);
    setStatsError(null);
    setOrganizationError(null);
    setRetryKey((current) => current + 1);
  }

  return (
    <PageContainer>
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Quản trị hệ thống" },
          { label: "Cơ sở y tế" },
        ]}
      />

      <PageHeader
        eyebrow="Quản trị hệ thống"
        title="Quản lý Cơ sở y tế"
        description="Tra cứu các cơ sở y tế đang hoạt động và tổ chức trực thuộc."
        actions={
          <Link
            href="/facilities/new"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#397B8C] px-4 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(57,123,140,0.18)] transition-colors hover:bg-[#2F6878] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#397B8C]"
          >
            <Plus aria-hidden="true" size={17} />
            Thêm cơ sở
          </Link>
        }
      />

      <Toast
        open={Boolean(successMessage)}
        message={successMessage}
        onDismiss={() => setSuccessMessage("")}
      />

      <FacilityStats totalActive={totalActive} loading={statsLoading} />
      {statsError && (
        <p role="status" className="-mt-3 text-xs text-[#9A5A44]">
          Không tải được thống kê tổng số cơ sở đang hoạt động: {statsError}
        </p>
      )}

      <div className="flex items-start gap-2 rounded-xl border border-[#d6e8e4] bg-[#f2faf7] px-4 py-3 text-xs leading-5 text-[#456d68]">
        <AlertCircle
          aria-hidden="true"
          size={16}
          className="mt-0.5 shrink-0"
        />
        <p>
          Danh sách và thống kê phản ánh các cơ sở ACTIVE do Backend trả về.
          Tên tổ chức được tra cứu riêng theo organizationId.
        </p>
      </div>

      {organizationError && (
        <p
          role="status"
          className="rounded-xl border border-[#f0dfc8] bg-[#fffaf2] px-4 py-3 text-xs leading-5 text-[#866b45]"
        >
          Không tải được danh sách tổ chức; tên tổ chức sẽ hiển thị là “Không
          xác định”. Danh sách cơ sở vẫn hoạt động. {organizationError}
        </p>
      )}

      <FacilitiesFilters
        keyword={keyword}
        address={address}
        onKeywordChange={(value) => {
          setLoading(true);
          setListError(null);
          setKeyword(value);
        }}
        onAddressChange={(value) => {
          setLoading(true);
          setListError(null);
          setAddress(value);
        }}
        onReset={resetFilters}
      />

      <section className="overflow-hidden rounded-2xl border border-[#DCE8E8] bg-white shadow-[0_8px_24px_rgba(38,59,69,0.05)]">
        <div className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-[#263B45]">
              Danh sách cơ sở y tế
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
            disabled={loading || statsLoading || organizationsLoading}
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
          <ErrorState
            title="Không thể tải danh sách cơ sở y tế"
            description={listError}
            onRetry={retry}
            retryLabel="Thử lại"
            className="rounded-none border-x-0 border-b-0 border-t border-[#EDF2F2] shadow-none"
          />
        ) : loading && facilities.length === 0 ? (
          <LoadingState label="Đang tải danh sách cơ sở y tế...">
            <TableSkeleton />
          </LoadingState>
        ) : (
          <FacilitiesTable
            facilities={facilities}
            organizationsById={organizationsById}
            page={page}
            pageSize={pageSize}
            loading={loading}
            organizationsLoading={organizationsLoading}
            keyword={appliedKeyword}
            address={appliedAddress}
          />
        )}

        {!listError && (
          <FacilitiesPagination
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
    </PageContainer>
  );
}
