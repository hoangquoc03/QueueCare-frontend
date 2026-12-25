"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  ChevronRight,
  Mail,
  Pencil,
  Phone,
  RefreshCw,
} from "lucide-react";
import { ApiClientError } from "@/lib/api/api-client";
import {
  getOrganization,
  type Organization,
} from "@/lib/api/organizations-api";

function messageFromError(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại.";
  }
  if (error.status === 400) {
    return "Mã tổ chức không đúng định dạng.";
  }
  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền xem chi tiết tổ chức này.";
  }
  if (error.status === 404) {
    return "Không tìm thấy tổ chức hoặc tổ chức không còn hoạt động.";
  }
  if (error.status >= 500) {
    return "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.";
  }
  return error.message;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function displayValue(value: string | null | undefined) {
  return value?.trim() ? value : "—";
}

function DetailSkeleton() {
  return (
    <div className="space-y-5" aria-label="Đang tải chi tiết tổ chức">
      <div className="h-4 w-72 max-w-full animate-pulse rounded bg-[#DDEFEA]" />
      <section className="rounded-2xl border border-[#DCE8E8] bg-white p-5 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-7">
        <div className="h-4 w-32 animate-pulse rounded bg-[#E4EDF6]" />
        <div className="mt-3 h-8 w-72 max-w-full animate-pulse rounded bg-[#DDEFEA]" />
        <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 7 }, (_, index) => (
            <div key={index} className="space-y-2">
              <div className="h-3 w-24 animate-pulse rounded bg-[#E4EDF6]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#DDEFEA]" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Breadcrumbs() {
  return (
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
      <Link
        href="/organizations"
        className="transition-colors hover:text-[#397B8C]"
      >
        Tổ chức
      </Link>
      <ChevronRight aria-hidden="true" size={13} />
      <span aria-current="page" className="font-medium text-[#397B8C]">
        Chi tiết tổ chức
      </span>
    </nav>
  );
}

function InfoField({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <dt className="text-[11px] font-medium text-[#82949A]">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium leading-6 text-[#263B45]">
        {value}
      </dd>
    </div>
  );
}

function RequestError({
  message,
  notFound,
  onRetry,
}: {
  message: string;
  notFound: boolean;
  onRetry: () => void;
}) {
  return (
    <section
      role={notFound ? "status" : "alert"}
      className="flex flex-col items-center rounded-2xl border border-[#DCE8E8] bg-white px-5 py-12 text-center shadow-[0_8px_24px_rgba(38,59,69,0.05)]"
    >
      <span
        className={`flex size-12 items-center justify-center rounded-full ${
          notFound
            ? "bg-[#E4EDF6] text-[#397B8C]"
            : "bg-[#fff0f1] text-[#d85f66]"
        }`}
      >
        <AlertCircle aria-hidden="true" size={21} />
      </span>
      <h2 className="mt-3 text-base font-semibold text-[#263B45]">
        {notFound
          ? "Không tìm thấy tổ chức"
          : "Không thể tải chi tiết tổ chức"}
      </h2>
      <p className="mt-1 max-w-lg text-sm leading-6 text-[#617780]">
        {message}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#397B8C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#2F6878]"
        >
          <RefreshCw aria-hidden="true" size={15} />
          Thử tải lại
        </button>
        <Link
          href="/organizations"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] transition-colors hover:bg-[#F1F5F6]"
        >
          <ArrowLeft aria-hidden="true" size={15} />
          Quay lại danh sách
        </Link>
      </div>
    </section>
  );
}

export function OrganizationDetailPage({ id }: { id: string }) {
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    getOrganization(id)
      .then((response) => {
        if (!active) return;
        setOrganization(response.data);
        setError(null);
        setNotFound(false);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setOrganization(null);
        setError(messageFromError(requestError));
        setNotFound(
          requestError instanceof ApiClientError &&
            requestError.status === 404,
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, retryKey]);

  function retry() {
    setLoading(true);
    setOrganization(null);
    setError(null);
    setNotFound(false);
    setRetryKey((current) => current + 1);
  }

  if (loading) {
    return <DetailSkeleton />;
  }

  if (!organization || error) {
    return (
      <div className="space-y-5">
        <Breadcrumbs />
        <RequestError message={error ?? "Không tìm thấy tổ chức."} notFound={notFound} onRetry={retry} />
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      <Breadcrumbs />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#397B8C]">
            Thông tin tổ chức
          </p>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#263B45] sm:text-[26px]">
            Chi tiết tổ chức
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h2 className="break-words text-base font-semibold text-[#285766]">
              {organization.name}
            </h2>
            <span className="inline-flex whitespace-nowrap rounded-full bg-[#eaf7f0] px-2.5 py-1 text-[11px] font-semibold text-[#298c63]">
              Đang hoạt động · {organization.status}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 self-start sm:self-auto">
          <Link
            href={`/organizations/${encodeURIComponent(organization.id)}/edit`}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#397B8C] px-4 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(57,123,140,0.18)] transition-colors hover:bg-[#2F6878]"
          >
            <Pencil aria-hidden="true" size={15} />
            Chỉnh sửa
          </Link>
          <Link
            href="/organizations"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] shadow-[0_4px_12px_rgba(38,59,69,0.04)] transition-colors hover:bg-[#F1F5F6]"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Quay lại danh sách
          </Link>
        </div>
      </header>

      <section className="rounded-2xl border border-[#DCE8E8] bg-white p-5 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-7">
        <div className="flex items-center gap-3 border-b border-[#EDF2F2] pb-4">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#DDEFEA] text-[#397B8C]">
            <Building2 aria-hidden="true" size={19} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[#263B45]">
              Thông tin tổ chức
            </h2>
            <p className="mt-0.5 text-xs text-[#617780]">
              Dữ liệu chi tiết từ hệ thống
            </p>
          </div>
        </div>
        <dl className="grid gap-x-8 gap-y-5 pt-5 sm:grid-cols-2 xl:grid-cols-3">
          <InfoField
            label="Tên tổ chức"
            value={displayValue(organization.name)}
          />
          <InfoField label="Trạng thái" value={organization.status} />
          <InfoField label="ID tổ chức" value={organization.id} />
          <div className="flex min-w-0 items-start gap-3">
            <Mail
              aria-hidden="true"
              size={17}
              className="mt-0.5 shrink-0 text-[#397B8C]"
            />
            <InfoField label="Email" value={displayValue(organization.email)} />
          </div>
          <div className="flex min-w-0 items-start gap-3">
            <Phone
              aria-hidden="true"
              size={17}
              className="mt-0.5 shrink-0 text-[#397B8C]"
            />
            <InfoField
              label="Số điện thoại"
              value={displayValue(organization.phone)}
            />
          </div>
          <InfoField
            label="Ngày tạo"
            value={formatDate(organization.createdAt)}
          />
          <InfoField
            label="Ngày cập nhật"
            value={formatDate(organization.updatedAt)}
          />
        </dl>
      </section>
    </div>
  );
}
