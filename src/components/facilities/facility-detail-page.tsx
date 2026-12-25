"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CircleOff,
  Mail,
  MapPin,
  Pencil,
  Phone,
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
} from "@/components/shared";
import {
  deactivateFacility,
  getFacility,
  type Facility,
} from "@/lib/api/facilities-api";
import { getAllActiveOrganizations } from "@/lib/api/organizations-api";
import { FacilityStatusBadge } from "@/components/facilities/facility-status-badge";

function messageFromError(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại.";
  }
  if (error.status === 400) {
    return "Mã cơ sở y tế không đúng định dạng.";
  }
  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền xem chi tiết cơ sở y tế này.";
  }
  if (error.status === 404) {
    return "Không tìm thấy cơ sở y tế hoặc cơ sở không còn hoạt động.";
  }
  if (error.status >= 500) {
    return "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.";
  }
  return error.message;
}

function deactivateErrorMessage(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi ngừng hoạt động cơ sở y tế. Vui lòng thử lại.";
  }
  if (error.status === 400) {
    return "Yêu cầu ngừng hoạt động không hợp lệ.";
  }
  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền ngừng hoạt động cơ sở y tế này.";
  }
  if (error.status === 404) {
    return "Không tìm thấy cơ sở y tế cần ngừng hoạt động.";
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

function InfoField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium text-[#82949A]">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium leading-6 text-[#263B45]">
        {value}
      </dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <PageContainer>
      <LoadingState label="Đang tải chi tiết cơ sở y tế...">
        <div className="space-y-5">
          <div className="h-4 w-72 max-w-full animate-pulse rounded bg-[#DDEFEA]" />
          <section className="rounded-2xl border border-[#DCE8E8] bg-white p-5 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-7">
            <div className="h-4 w-32 animate-pulse rounded bg-[#E4EDF6]" />
            <div className="mt-3 h-8 w-72 max-w-full animate-pulse rounded bg-[#DDEFEA]" />
            <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 9 }, (_, index) => (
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

export function FacilityDetailPage({ id }: { id: string }) {
  const router = useRouter();
  const [facility, setFacility] = useState<Facility | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);
  const [organizationName, setOrganizationName] = useState<string | null>(null);
  const [organizationError, setOrganizationError] = useState<string | null>(
    null,
  );
  const [organizationLoading, setOrganizationLoading] = useState(true);
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);
  const [deactivateLoading, setDeactivateLoading] = useState(false);
  const [deactivateError, setDeactivateError] = useState<string | null>(null);
  const deactivateGuard = useRef(false);

  useEffect(() => {
    let active = true;
    getFacility(id)
      .then((response) => {
        if (!active) return;
        setFacility(response.data);
        setError(null);
        setNotFound(false);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setFacility(null);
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

  useEffect(() => {
    if (!facility) return;
    let active = true;
    getAllActiveOrganizations()
      .then((organizations) => {
        if (!active) return;
        const organization = organizations.find(
          (item) =>
            item.id === facility.organizationId && item.status === "ACTIVE",
        );
        setOrganizationName(organization?.name ?? null);
        setOrganizationError(null);
      })
      .catch((lookupError: unknown) => {
        if (!active) return;
        setOrganizationName(null);
        setOrganizationError(messageFromError(lookupError));
      })
      .finally(() => {
        if (active) setOrganizationLoading(false);
      });

    return () => {
      active = false;
    };
  }, [facility, retryKey]);

  function retry() {
    setLoading(true);
    setFacility(null);
    setError(null);
    setNotFound(false);
    setOrganizationLoading(true);
    setOrganizationError(null);
    setOrganizationName(null);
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
      !facility ||
      facility.status !== "ACTIVE"
    ) {
      return;
    }

    deactivateGuard.current = true;
    setDeactivateLoading(true);
    setDeactivateError(null);
    try {
      await deactivateFacility(facility.id);
      setDeactivateDialogOpen(false);
      router.push("/facilities?notice=facility-deactivated");
    } catch (requestError) {
      setDeactivateError(deactivateErrorMessage(requestError));
    } finally {
      deactivateGuard.current = false;
      setDeactivateLoading(false);
    }
  }

  if (loading) {
    return <DetailSkeleton />;
  }

  if (!facility || error) {
    return (
      <PageContainer>
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Quản trị hệ thống" },
            { label: "Cơ sở y tế", href: "/facilities" },
            { label: "Chi tiết cơ sở y tế" },
          ]}
        />
        {notFound ? (
          <section
            role="status"
            className="flex flex-col items-center rounded-2xl border border-[#DCE8E8] bg-white px-5 py-12 text-center shadow-[0_8px_24px_rgba(38,59,69,0.05)]"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-[#E4EDF6] text-[#397B8C]">
              <AlertCircle aria-hidden="true" size={21} />
            </span>
            <h2 className="mt-3 text-base font-semibold text-[#263B45]">
              Không tìm thấy cơ sở y tế
            </h2>
            <p className="mt-1 max-w-lg text-sm leading-6 text-[#617780]">
              {error ?? "Không tìm thấy cơ sở y tế yêu cầu."}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={retry}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#397B8C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#2F6878]"
              >
                Thử tải lại
              </button>
              <Link
                href="/facilities"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] transition-colors hover:bg-[#F1F5F6]"
              >
                <ArrowLeft aria-hidden="true" size={15} />
                Quay lại danh sách
              </Link>
            </div>
          </section>
        ) : (
          <ErrorState
            title="Không thể tải chi tiết cơ sở y tế"
            description={error ?? "Đã xảy ra lỗi khi tải dữ liệu."}
            onRetry={retry}
            retryLabel="Thử tải lại"
            actions={
              <Link
                href="/facilities"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] transition-colors hover:bg-[#F1F5F6]"
              >
                <ArrowLeft aria-hidden="true" size={15} />
                Quay lại danh sách
              </Link>
            }
          />
        )}
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Quản trị hệ thống" },
          { label: "Cơ sở y tế", href: "/facilities" },
          { label: "Chi tiết cơ sở y tế" },
        ]}
      />
      <PageHeader
        eyebrow="Thông tin cơ sở y tế"
        title="Chi tiết cơ sở y tế"
        description={facility.name}
        actions={
          <>
            {facility.status === "ACTIVE" && (
              <button
                type="button"
                onClick={openDeactivateDialog}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#efd2c7] bg-[#fff8f4] px-4 text-sm font-semibold text-[#A64F3A] transition-colors hover:bg-[#ffede4]"
              >
                <CircleOff aria-hidden="true" size={15} />
                Ngừng hoạt động
              </button>
            )}
            <Link
              href={`/facilities/${encodeURIComponent(facility.id)}/edit`}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#397B8C] px-4 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(57,123,140,0.18)] transition-colors hover:bg-[#2F6878]"
            >
              <Pencil aria-hidden="true" size={15} />
              Chỉnh sửa
            </Link>
            <Link
              href="/facilities"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] shadow-[0_4px_12px_rgba(38,59,69,0.04)] transition-colors hover:bg-[#F1F5F6]"
            >
              <ArrowLeft aria-hidden="true" size={16} />
              Quay lại danh sách
            </Link>
          </>
        }
      />

      {organizationError && (
        <p
          role="status"
          className="rounded-xl border border-[#f0dfc8] bg-[#fffaf2] px-4 py-3 text-xs leading-5 text-[#866b45]"
        >
          Không tải được thông tin tổ chức; tên hiển thị là “Không xác định”.
          {` ${organizationError}`}
        </p>
      )}

      <FormSection
        title="Thông tin cơ sở y tế"
        description="Dữ liệu chi tiết từ hệ thống"
        icon={Building2}
      >
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
          <div className="sm:col-span-2 xl:col-span-3">
            <dt className="text-[11px] font-medium text-[#82949A]">
              Tên cơ sở y tế
            </dt>
            <dd className="mt-1 flex flex-wrap items-center gap-2 text-sm font-semibold leading-6 text-[#263B45]">
              <span className="break-words">{displayValue(facility.name)}</span>
              <FacilityStatusBadge status={facility.status} />
            </dd>
          </div>
          <InfoField
            label="Tổ chức"
            value={
              organizationLoading
                ? "Đang tra cứu..."
                : organizationName ?? "Không xác định"
            }
          />
          <InfoField label="ID tổ chức" value={facility.organizationId} />
          <InfoField label="Trạng thái" value={facility.status} />
          <div className="flex min-w-0 items-start gap-3">
            <MapPin
              aria-hidden="true"
              size={17}
              className="mt-0.5 shrink-0 text-[#397B8C]"
            />
            <InfoField label="Địa chỉ" value={displayValue(facility.address)} />
          </div>
          <div className="flex min-w-0 items-start gap-3">
            <Mail
              aria-hidden="true"
              size={17}
              className="mt-0.5 shrink-0 text-[#397B8C]"
            />
            <InfoField label="Email" value={displayValue(facility.email)} />
          </div>
          <div className="flex min-w-0 items-start gap-3">
            <Phone
              aria-hidden="true"
              size={17}
              className="mt-0.5 shrink-0 text-[#397B8C]"
            />
            <InfoField
              label="Số điện thoại"
              value={displayValue(facility.phone)}
            />
          </div>
          <InfoField label="ID cơ sở y tế" value={facility.id} />
          <InfoField
            label="Ngày tạo"
            value={formatDate(facility.createdAt)}
          />
          <InfoField
            label="Ngày cập nhật"
            value={formatDate(facility.updatedAt)}
          />
        </dl>
      </FormSection>
      <ConfirmDialog
        open={deactivateDialogOpen}
        title="Ngừng hoạt động cơ sở y tế?"
        description={
          <>
            Bạn có chắc chắn muốn ngừng hoạt động cơ sở y tế{" "}
            <span className="font-semibold text-[#263B45]">
              {facility.name}
            </span>
            ? Cơ sở sẽ không còn xuất hiện trong danh sách đang hoạt động.
          </>
        }
        error={deactivateError}
        loading={deactivateLoading}
        onCancel={closeDeactivateDialog}
        onConfirm={confirmDeactivate}
        confirmLabel="Xác nhận ngừng hoạt động"
      />
    </PageContainer>
  );
}
