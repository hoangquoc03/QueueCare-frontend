"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CircleOff,
  Mail,
  Pencil,
  Phone,
  RefreshCw,
} from "lucide-react";
import { ApiClientError } from "@/lib/api/api-client";
import {
  Breadcrumb,
  ConfirmDialog,
  ErrorState,
  FormSection,
  LoadingState,
  PageContainer,
  PageHeader,
  StatusBadge,
} from "@/components/shared";
import {
  deactivateOrganization,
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
    <PageContainer>
      <LoadingState label="Đang tải chi tiết tổ chức...">
        <div className="space-y-5">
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
      </LoadingState>
    </PageContainer>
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
  if (!notFound) {
    return (
      <ErrorState
        title="Không thể tải chi tiết tổ chức"
        description={message}
        onRetry={onRetry}
        retryLabel="Thử tải lại"
        actions={
          <Link
            href="/organizations"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] transition-colors hover:bg-[#F1F5F6]"
          >
            <ArrowLeft aria-hidden="true" size={15} />
            Quay lại danh sách
          </Link>
        }
      />
    );
  }

  return (
    <section
      role="status"
      className="flex flex-col items-center rounded-2xl border border-[#DCE8E8] bg-white px-5 py-12 text-center shadow-[0_8px_24px_rgba(38,59,69,0.05)]"
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-[#E4EDF6] text-[#397B8C]">
        <AlertCircle aria-hidden="true" size={21} />
      </span>
      <h2 className="mt-3 text-base font-semibold text-[#263B45]">
        Không tìm thấy tổ chức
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

function deactivateErrorMessage(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi vô hiệu hóa tổ chức. Vui lòng thử lại.";
  }
  if (error.status === 400) {
    return "Yêu cầu vô hiệu hóa không hợp lệ.";
  }
  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền vô hiệu hóa tổ chức.";
  }
  if (error.status === 404) {
    return "Không tìm thấy tổ chức cần vô hiệu hóa.";
  }
  if (error.status >= 500) {
    return "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.";
  }
  return error.message;
}

export function OrganizationDetailPage({ id }: { id: string }) {
  const router = useRouter();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);
  const [deactivateLoading, setDeactivateLoading] = useState(false);
  const [deactivateError, setDeactivateError] = useState<string | null>(null);
  const deactivateGuard = useRef(false);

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

  function openDeactivateDialog() {
    setDeactivateError(null);
    setDeactivateDialogOpen(true);
  }

  function closeDeactivateDialog() {
    if (deactivateGuard.current) return;
    setDeactivateDialogOpen(false);
    setDeactivateError(null);
  }

  async function confirmDeactivate() {
    if (
      deactivateGuard.current ||
      !organization ||
      organization.status !== "ACTIVE"
    ) {
      return;
    }

    deactivateGuard.current = true;
    setDeactivateLoading(true);
    setDeactivateError(null);
    try {
      await deactivateOrganization(organization.id);
      setDeactivateDialogOpen(false);
      router.push("/organizations?notice=organization-deactivated");
      router.refresh();
    } catch (error) {
      setDeactivateError(deactivateErrorMessage(error));
    } finally {
      deactivateGuard.current = false;
      setDeactivateLoading(false);
    }
  }

  if (loading) {
    return <DetailSkeleton />;
  }

  if (!organization || error) {
    return (
      <PageContainer>
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Quản trị hệ thống" },
            { label: "Tổ chức", href: "/organizations" },
            { label: "Chi tiết tổ chức" },
          ]}
        />
        <RequestError
          message={error ?? "Không tìm thấy tổ chức."}
          notFound={notFound}
          onRetry={retry}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Quản trị hệ thống" },
          { label: "Tổ chức", href: "/organizations" },
          { label: "Chi tiết tổ chức" },
        ]}
      />

      <PageHeader
        eyebrow="Thông tin tổ chức"
        title="Chi tiết tổ chức"
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="break-words text-base font-semibold text-[#285766]">
              {organization.name}
            </span>
            <StatusBadge
              status={organization.status}
              activeLabel={`Đang hoạt động · ${organization.status}`}
              inactiveLabel={`Ngừng hoạt động · ${organization.status}`}
            />
          </span>
        }
        actions={
          <>
            {organization.status === "ACTIVE" && (
              <button
                type="button"
                onClick={openDeactivateDialog}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#efd2c7] bg-[#fff8f4] px-4 text-sm font-semibold text-[#A64F3A] transition-colors hover:bg-[#ffede4]"
              >
                <CircleOff aria-hidden="true" size={15} />
                Vô hiệu hóa
              </button>
            )}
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
          </>
        }
      />

      <FormSection
        title="Thông tin tổ chức"
        description="Dữ liệu chi tiết từ hệ thống"
        icon={Building2}
        contentClassName="!px-5 !pt-0 !pb-5 sm:!px-7 sm:!pb-7"
      >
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
      </FormSection>
      <ConfirmDialog
        open={deactivateDialogOpen}
        title="Vô hiệu hóa tổ chức?"
        description={
          <>
            Bạn có chắc chắn muốn vô hiệu hóa tổ chức{" "}
            <span className="font-semibold text-[#263B45]">
              {organization.name}
            </span>{" "}
            không? Sau khi vô hiệu hóa, tổ chức sẽ không còn xuất hiện trong
            danh sách tổ chức đang hoạt động.
          </>
        }
        error={deactivateError}
        loading={deactivateLoading}
        onCancel={closeDeactivateDialog}
        onConfirm={confirmDeactivate}
        confirmLabel="Xác nhận vô hiệu hóa"
      />
    </PageContainer>
  );
}
