"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  ChevronRight,
  ClipboardList,
  CircleOff,
  LoaderCircle,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RefreshCw,
} from "lucide-react";
import { ApiClientError } from "@/lib/api/api-client";
import {
  deactivateDepartment,
  getAllActiveFacilities,
  getDepartment,
  type Department,
  type Facility,
} from "@/lib/api/departments-api";
import { DepartmentStatusBadge } from "@/components/departments/department-status-badge";

function messageFromError(error: unknown) {
  return error instanceof ApiClientError
    ? error.message
    : "Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại.";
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

function deactivateErrorMessage(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi vô hiệu hóa khoa/phòng. Vui lòng thử lại.";
  }
  if (error.status === 400) {
    return "Yêu cầu vô hiệu hóa không hợp lệ.";
  }
  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền vô hiệu hóa khoa/phòng.";
  }
  if (error.status === 404) {
    return "Không tìm thấy khoa/phòng cần vô hiệu hóa.";
  }
  if (error.status >= 500) {
    return "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.";
  }
  return error.message;
}

function DeactivateDialog({
  departmentName,
  error,
  loading,
  onCancel,
  onConfirm,
}: {
  departmentName: string;
  error: string | null;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#263B45]/40 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="deactivate-department-title"
        aria-describedby="deactivate-department-description"
        className="w-full max-w-[480px] rounded-2xl border border-[#DCE8E8] bg-white p-5 shadow-[0_20px_60px_rgba(38,59,69,0.2)] sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fff0e8] text-[#c66b43]">
            <CircleOff aria-hidden="true" size={19} />
          </span>
          <div>
            <h2
              id="deactivate-department-title"
              className="text-base font-semibold text-[#263B45]"
            >
              Vô hiệu hóa khoa/phòng?
            </h2>
            <p
              id="deactivate-department-description"
              className="mt-2 text-sm leading-6 text-[#617780]"
            >
              Bạn có chắc chắn muốn vô hiệu hóa khoa/phòng{" "}
              <span className="font-semibold text-[#263B45]">
                {departmentName}
              </span>{" "}
              không? Sau khi vô hiệu hóa, khoa/phòng sẽ không còn xuất hiện
              trong danh sách khoa/phòng đang hoạt động.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-[#f1d8d8] bg-[#fff8f8] px-3 py-2.5 text-sm leading-5 text-[#9A5A5A]"
          >
            <AlertCircle
              aria-hidden="true"
              size={17}
              className="mt-0.5 shrink-0"
            />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-medium text-[#617780] transition-colors hover:bg-[#F1F5F6] disabled:cursor-not-allowed disabled:opacity-55"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#B95D45] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#A64F3A] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {loading ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  size={16}
                  className="animate-spin"
                />
                Đang xử lý...
              </>
            ) : (
              "Xác nhận vô hiệu hóa"
            )}
          </button>
        </div>
      </section>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-5" aria-label="Đang tải chi tiết khoa/phòng">
      <div className="h-4 w-64 animate-pulse rounded bg-[#DDEFEA]" />
      <div className="rounded-2xl border border-[#DCE8E8] bg-white p-5 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-7">
        <div className="h-4 w-28 animate-pulse rounded bg-[#E4EDF6]" />
        <div className="mt-3 h-8 w-64 max-w-full animate-pulse rounded bg-[#DDEFEA]" />
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="space-y-2">
              <div className="h-3 w-24 animate-pulse rounded bg-[#E4EDF6]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#DDEFEA]" />
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-[#DCE8E8] bg-white p-5 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-7">
        <div className="h-5 w-48 animate-pulse rounded bg-[#E4EDF6]" />
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="space-y-2">
              <div className="h-3 w-20 animate-pulse rounded bg-[#E4EDF6]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#DDEFEA]" />
            </div>
          ))}
        </div>
      </div>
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
      <Link
        href="/departments"
        className="transition-colors hover:text-[#397B8C]"
      >
        Khoa phòng
      </Link>
      <ChevronRight aria-hidden="true" size={13} />
      <span aria-current="page" className="font-medium text-[#397B8C]">
        Chi tiết khoa phòng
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
          ? "Không tìm thấy khoa/phòng"
          : "Không thể tải chi tiết khoa/phòng"}
      </h2>
      <p className="mt-1 max-w-lg text-sm leading-6 text-[#617780]">
        {message}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {!notFound && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#397B8C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#2F6878]"
          >
            <RefreshCw aria-hidden="true" size={15} />
            Thử tải lại
          </button>
        )}
        <Link
          href="/departments"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] transition-colors hover:bg-[#F1F5F6]"
        >
          <ArrowLeft aria-hidden="true" size={15} />
          Quay lại danh sách
        </Link>
      </div>
    </section>
  );
}

export function DepartmentDetailPage({ id }: { id: string }) {
  const router = useRouter();
  const [department, setDepartment] = useState<Department | null>(null);
  const [departmentError, setDepartmentError] = useState<string | null>(null);
  const [departmentNotFound, setDepartmentNotFound] = useState(false);
  const [departmentLoading, setDepartmentLoading] = useState(true);
  const [departmentRetry, setDepartmentRetry] = useState(0);

  const [facility, setFacility] = useState<Facility | null>(null);
  const [facilityError, setFacilityError] = useState<string | null>(null);
  const [facilityMissing, setFacilityMissing] = useState(false);
  const [facilityLoading, setFacilityLoading] = useState(true);
  const [facilityRetry, setFacilityRetry] = useState(0);
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);
  const [deactivateLoading, setDeactivateLoading] = useState(false);
  const [deactivateError, setDeactivateError] = useState<string | null>(null);
  const deactivateGuard = useRef(false);

  useEffect(() => {
    let active = true;
    getDepartment(id)
      .then((response) => {
        if (!active) return;
        setDepartment(response.data);
        setDepartmentError(null);
        setDepartmentNotFound(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setDepartmentError(messageFromError(error));
        setDepartmentNotFound(
          error instanceof ApiClientError && error.status === 404,
        );
      })
      .finally(() => {
        if (active) setDepartmentLoading(false);
      });

    return () => {
      active = false;
    };
  }, [departmentRetry, id]);

  useEffect(() => {
    if (!department) return;
    let active = true;
    getAllActiveFacilities()
      .then((facilities) => {
        if (!active) return;
        const match =
          facilities.find((item) => item.id === department.facilityId) ?? null;
        setFacility(match);
        setFacilityMissing(match === null);
        setFacilityError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setFacility(null);
        setFacilityMissing(false);
        setFacilityError(messageFromError(error));
      })
      .finally(() => {
        if (active) setFacilityLoading(false);
      });

    return () => {
      active = false;
    };
  }, [department, facilityRetry]);

  function retryDepartment() {
    setDepartmentLoading(true);
    setDepartment(null);
    setDepartmentError(null);
    setDepartmentNotFound(false);
    setFacility(null);
    setFacilityError(null);
    setFacilityMissing(false);
    setFacilityLoading(true);
    setDepartmentRetry((current) => current + 1);
  }

  function retryFacility() {
    setFacilityLoading(true);
    setFacilityError(null);
    setFacilityMissing(false);
    setFacilityRetry((current) => current + 1);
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
      !department ||
      department.status !== "ACTIVE"
    ) {
      return;
    }

    deactivateGuard.current = true;
    setDeactivateLoading(true);
    setDeactivateError(null);
    try {
      await deactivateDepartment(department.id);
      setDeactivateDialogOpen(false);
      router.push("/departments");
      router.refresh();
    } catch (error) {
      setDeactivateError(deactivateErrorMessage(error));
    } finally {
      deactivateGuard.current = false;
      setDeactivateLoading(false);
    }
  }

  if (departmentLoading) {
    return <DetailSkeleton />;
  }

  if (!department || departmentError) {
    return (
      <div className="space-y-5">
        <Breadcrumbs />
        <RequestError
          message={departmentError ?? "Không tìm thấy khoa/phòng yêu cầu."}
          notFound={departmentNotFound}
          onRetry={retryDepartment}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      <Breadcrumbs />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#397B8C]">
            Thông tin khoa/phòng
          </p>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#263B45] sm:text-[26px]">
            Chi tiết khoa/phòng
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h2 className="break-words text-base font-semibold text-[#285766]">
              {department.name}
            </h2>
            <DepartmentStatusBadge status={department.status} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 self-start sm:self-auto">
          {department.status === "ACTIVE" && (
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
            href={`/departments/${encodeURIComponent(department.id)}/edit`}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#397B8C] px-4 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(57,123,140,0.18)] transition-colors hover:bg-[#2F6878]"
          >
            <Pencil aria-hidden="true" size={15} />
            Chỉnh sửa
          </Link>
          <Link
            href="/departments"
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
            <ClipboardList aria-hidden="true" size={19} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[#263B45]">
              Thông tin khoa/phòng
            </h2>
            <p className="mt-0.5 text-xs text-[#617780]">
              Dữ liệu chi tiết từ hệ thống
            </p>
          </div>
        </div>
        <dl className="grid gap-x-8 gap-y-5 pt-5 sm:grid-cols-2 xl:grid-cols-3">
          <InfoField label="Tên khoa/phòng" value={displayValue(department.name)} />
          <InfoField
            label="Trạng thái"
            value={displayValue(department.status)}
          />
          <InfoField label="Department ID" value={department.id} />
          <InfoField label="Facility ID" value={department.facilityId} />
          <InfoField
            label="Ngày tạo"
            value={formatDate(department.createdAt)}
          />
          <InfoField
            label="Ngày cập nhật"
            value={formatDate(department.updatedAt)}
          />
          <InfoField
            label="Mô tả"
            value={displayValue(department.description)}
            className="sm:col-span-2 xl:col-span-3"
          />
        </dl>
      </section>

      <section className="rounded-2xl border border-[#DCE8E8] bg-white p-5 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-7">
        <div className="flex items-center gap-3 border-b border-[#EDF2F2] pb-4">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#E4EDF6] text-[#397B8C]">
            <Building2 aria-hidden="true" size={19} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[#263B45]">
              Cơ sở y tế trực thuộc
            </h2>
            <p className="mt-0.5 text-xs text-[#617780]">
              Thông tin cơ sở được tra cứu theo Facility ID
            </p>
          </div>
        </div>

        {facilityLoading ? (
          <div
            aria-label="Đang tải thông tin cơ sở"
            className="grid gap-5 pt-5 sm:grid-cols-2"
          >
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="space-y-2">
                <div className="h-3 w-20 animate-pulse rounded bg-[#E4EDF6]" />
                <div className="h-4 w-full animate-pulse rounded bg-[#DDEFEA]" />
              </div>
            ))}
          </div>
        ) : facilityError ? (
          <div
            role="alert"
            className="mt-5 flex flex-col gap-3 rounded-xl border border-[#f1d8d8] bg-[#fff8f8] p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2 text-sm text-[#9A5A5A]">
              <AlertCircle
                aria-hidden="true"
                size={17}
                className="mt-0.5 shrink-0"
              />
              <p>
                Không tải được thông tin cơ sở. Chi tiết khoa/phòng vẫn được
                hiển thị. {facilityError}
              </p>
            </div>
            <button
              type="button"
              onClick={retryFacility}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[#e8caca] bg-white px-3 text-xs font-semibold text-[#9A5A5A] transition-colors hover:bg-[#fff0f1] sm:self-auto"
            >
              <RefreshCw aria-hidden="true" size={14} />
              Thử tải lại
            </button>
          </div>
        ) : facilityMissing ? (
          <div
            role="status"
            className="mt-5 flex items-start gap-2 rounded-xl border border-[#f0dfc8] bg-[#fffaf2] p-4 text-sm leading-6 text-[#866b45]"
          >
            <AlertCircle
              aria-hidden="true"
              size={17}
              className="mt-0.5 shrink-0"
            />
            <p>
              Không tìm thấy cơ sở đang hoạt động có ID{" "}
              <span className="break-all font-medium">{department.facilityId}</span>.
              Dữ liệu khoa/phòng vẫn được hiển thị.
            </p>
          </div>
        ) : facility ? (
          <div className="pt-5">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F8FBFB] p-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#DDEFEA] text-[#397B8C]">
                  <Building2 aria-hidden="true" size={18} />
                </span>
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-[#263B45]">
                    {displayValue(facility.name)}
                  </p>
                  <p className="mt-1 break-all text-[10px] text-[#82949A]">
                    {facility.id}
                  </p>
                </div>
              </div>
              {facility.status && (
                <DepartmentStatusBadge status={facility.status} />
              )}
            </div>

            <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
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
            </dl>
          </div>
        ) : (
          <div className="py-5 text-sm text-[#617780]">
            Chưa có dữ liệu cơ sở để hiển thị.
          </div>
        )}
      </section>
      {deactivateDialogOpen && (
        <DeactivateDialog
          departmentName={department.name}
          error={deactivateError}
          loading={deactivateLoading}
          onCancel={closeDeactivateDialog}
          onConfirm={confirmDeactivate}
        />
      )}
    </div>
  );
}
