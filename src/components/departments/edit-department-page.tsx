"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import { ApiClientError } from "@/lib/api/api-client";
import {
  getAllActiveFacilities,
  getDepartment,
  updateDepartment,
  type Department,
  type Facility,
} from "@/lib/api/departments-api";

const fieldClassName =
  "mt-1.5 h-11 w-full rounded-xl border border-[#DCE8E8] bg-[#F8FBFB] px-3 text-sm text-[#263B45] outline-none transition focus:border-[#397B8C] focus:bg-white focus:ring-2 focus:ring-[#397B8C]/10 disabled:cursor-not-allowed disabled:opacity-65";

type FieldErrors = Partial<Record<"name" | "description", string>>;

function errorText(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi cập nhật khoa/phòng. Vui lòng thử lại.";
  }

  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền cập nhật khoa/phòng.";
  }
  if (error.status === 404) {
    return "Không tìm thấy khoa/phòng cần cập nhật.";
  }
  if (error.status === 409) {
    return "Tên khoa/phòng đã tồn tại trong cơ sở này.";
  }
  if (error.status >= 500) {
    return "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.";
  }
  return error.message;
}

function fieldErrorsFromApi(error: unknown): FieldErrors {
  if (!(error instanceof ApiClientError)) return {};

  const result: FieldErrors = {};
  for (const fieldError of error.fieldErrors) {
    if (fieldError.field === "name" || fieldError.field === "description") {
      result[fieldError.field] = fieldError.message;
    }
  }
  return result;
}

function EditSkeleton() {
  return (
    <div className="space-y-5" aria-label="Đang tải thông tin khoa/phòng">
      <div className="h-4 w-64 animate-pulse rounded bg-[#DDEFEA]" />
      <div className="rounded-2xl border border-[#DCE8E8] bg-white p-5 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-7">
        <div className="h-5 w-56 animate-pulse rounded bg-[#E4EDF6]" />
        <div className="mt-6 h-11 animate-pulse rounded-xl bg-[#DDEFEA]" />
        <div className="mt-5 h-11 animate-pulse rounded-xl bg-[#DDEFEA]" />
        <div className="mt-5 h-32 animate-pulse rounded-xl bg-[#E4EDF6]" />
      </div>
    </div>
  );
}

export function EditDepartmentPage({ id }: { id: string }) {
  const router = useRouter();
  const [department, setDepartment] = useState<Department | null>(null);
  const [departmentLoading, setDepartmentLoading] = useState(true);
  const [departmentError, setDepartmentError] = useState<string | null>(null);
  const [departmentNotFound, setDepartmentNotFound] = useState(false);
  const [departmentRetry, setDepartmentRetry] = useState(0);

  const [facility, setFacility] = useState<Facility | null>(null);
  const [facilityLoading, setFacilityLoading] = useState(true);
  const [facilityError, setFacilityError] = useState<string | null>(null);
  const [facilityMissing, setFacilityMissing] = useState(false);
  const [facilityRetry, setFacilityRetry] = useState(0);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitGuard = useRef(false);

  useEffect(() => {
    let active = true;
    getDepartment(id)
      .then((response) => {
        if (!active) return;
        setDepartment(response.data);
        setName(response.data.name ?? "");
        setDescription(response.data.description ?? "");
        setDepartmentError(null);
        setDepartmentNotFound(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setDepartmentError(
          error instanceof ApiClientError
            ? error.message
            : "Đã xảy ra lỗi khi tải khoa/phòng. Vui lòng thử lại.",
        );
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
          facilities.find(
            (item) =>
              item.id === department.facilityId && item.status === "ACTIVE",
          ) ?? null;
        setFacility(match);
        setFacilityMissing(match === null);
        setFacilityError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setFacility(null);
        setFacilityMissing(false);
        setFacilityError(
          error instanceof ApiClientError
            ? error.message
            : "Không thể tải thông tin cơ sở y tế.",
        );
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
    setFacilityLoading(true);
    setFacilityError(null);
    setFacilityMissing(false);
    setDepartmentRetry((current) => current + 1);
  }

  function retryFacility() {
    setFacilityLoading(true);
    setFacilityError(null);
    setFacilityMissing(false);
    setFacilityRetry((current) => current + 1);
  }

  function clearFieldError(field: keyof FieldErrors) {
    setFieldErrors((current) => {
      if (!(field in current)) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setSubmitError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitGuard.current || !department) return;

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const nextErrors: FieldErrors = {};

    if (!trimmedName) {
      nextErrors.name = "Vui lòng nhập tên khoa/phòng.";
    } else if (trimmedName.length > 150) {
      nextErrors.name = "Tên khoa/phòng không được vượt quá 150 ký tự.";
    }
    if (trimmedDescription.length > 500) {
      nextErrors.description = "Mô tả không được vượt quá 500 ký tự.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setSubmitError(null);
      return;
    }

    submitGuard.current = true;
    setSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);

    try {
      await updateDepartment(id, {
        facilityId: department.facilityId,
        name: trimmedName,
        description: trimmedDescription || "",
      });
      const detailPath = `/departments/${encodeURIComponent(id)}`;
      router.push(detailPath);
      router.refresh();
    } catch (error) {
      setFieldErrors(fieldErrorsFromApi(error));
      setSubmitError(errorText(error));
    } finally {
      submitGuard.current = false;
      setSubmitting(false);
    }
  }

  if (departmentLoading) {
    return <EditSkeleton />;
  }

  if (!department || departmentError) {
    return (
      <div className="space-y-5">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-[#82949A]"
        >
          <Link href="/dashboard" className="hover:text-[#397B8C]">
            Dashboard
          </Link>
          <ChevronRight aria-hidden="true" size={13} />
          <Link href="/departments" className="hover:text-[#397B8C]">
            Khoa phòng
          </Link>
          <ChevronRight aria-hidden="true" size={13} />
          <span aria-current="page" className="font-medium text-[#397B8C]">
            Chỉnh sửa khoa/phòng
          </span>
        </nav>
        <section
          role={departmentNotFound ? "status" : "alert"}
          className="flex flex-col items-center rounded-2xl border border-[#DCE8E8] bg-white px-5 py-12 text-center shadow-[0_8px_24px_rgba(38,59,69,0.05)]"
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-[#fff0f1] text-[#d85f66]">
            <AlertCircle aria-hidden="true" size={21} />
          </span>
          <h1 className="mt-3 text-base font-semibold text-[#263B45]">
            {departmentNotFound
              ? "Không tìm thấy khoa/phòng"
              : "Không thể tải khoa/phòng"}
          </h1>
          <p className="mt-1 max-w-lg text-sm leading-6 text-[#617780]">
            {departmentError ?? "Không tìm thấy khoa/phòng cần chỉnh sửa."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {!departmentNotFound && (
              <button
                type="button"
                onClick={retryDepartment}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#397B8C] px-4 text-sm font-semibold text-white hover:bg-[#2F6878]"
              >
                <RefreshCw aria-hidden="true" size={15} />
                Thử tải lại
              </button>
            )}
            <Link
              href={
                departmentNotFound
                  ? "/departments"
                  : `/departments/${encodeURIComponent(id)}`
              }
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] hover:bg-[#F1F5F6]"
            >
              <ArrowLeft aria-hidden="true" size={15} />
              {departmentNotFound ? "Quay lại danh sách" : "Quay lại chi tiết"}
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#82949A]"
      >
        <Link href="/dashboard" className="hover:text-[#397B8C]">
          Dashboard
        </Link>
        <ChevronRight aria-hidden="true" size={13} />
        <Link href="/departments" className="hover:text-[#397B8C]">
          Khoa phòng
        </Link>
        <ChevronRight aria-hidden="true" size={13} />
        <Link
          href={`/departments/${encodeURIComponent(id)}`}
          className="hover:text-[#397B8C]"
        >
          Chi tiết khoa phòng
        </Link>
        <ChevronRight aria-hidden="true" size={13} />
        <span aria-current="page" className="font-medium text-[#397B8C]">
          Chỉnh sửa khoa/phòng
        </span>
      </nav>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#397B8C]">
            Quản trị hệ thống
          </p>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#263B45] sm:text-[26px]">
            Chỉnh sửa khoa/phòng
          </h1>
          <p className="mt-1 text-sm leading-6 text-[#617780]">
            Cập nhật tên và mô tả của {department.name}.
          </p>
        </div>
        <Link
          href={`/departments/${encodeURIComponent(id)}`}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] hover:bg-[#F1F5F6] sm:self-auto"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Quay lại chi tiết
        </Link>
      </header>

      <section className="overflow-hidden rounded-2xl border border-[#DCE8E8] bg-white shadow-[0_8px_24px_rgba(38,59,69,0.05)]">
        <div className="flex items-center gap-3 border-b border-[#EDF2F2] px-5 py-4 sm:px-7">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#DDEFEA] text-[#397B8C]">
            <Building2 aria-hidden="true" size={19} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[#263B45]">
              Thông tin khoa/phòng
            </h2>
            <p className="mt-0.5 text-xs text-[#617780]">
              Cơ sở trực thuộc được giữ nguyên theo dữ liệu hiện tại
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold text-[#263B45]">
                Cơ sở trực thuộc
              </p>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE8E8] bg-[#F8FBFB] px-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#DDEFEA] text-[#397B8C]">
                    <Building2 aria-hidden="true" size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium text-[#263B45]">
                      {facilityLoading
                        ? "Đang tải tên cơ sở..."
                        : facility?.name ?? "Không tải được tên cơ sở"}
                    </p>
                    <p className="mt-0.5 break-all text-[10px] text-[#82949A]">
                      {department.facilityId}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#E4EDF6] px-2.5 py-1 text-[10px] font-semibold text-[#397B8C]">
                  Chỉ đọc
                </span>
              </div>
              {facilityError && (
                <div
                  role="alert"
                  className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#f1d8d8] bg-[#fff8f8] px-3 py-2.5 text-xs text-[#9A5A5A]"
                >
                  <span>
                    Không tải được thông tin cơ sở. Bạn vẫn có thể chỉnh sửa
                    khoa/phòng. {facilityError}
                  </span>
                  <button
                    type="button"
                    onClick={retryFacility}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e8caca] bg-white px-2.5 font-semibold hover:bg-[#fff0f1]"
                  >
                    <RefreshCw aria-hidden="true" size={13} />
                    Thử lại
                  </button>
                </div>
              )}
              {facilityMissing && !facilityError && (
                <p role="status" className="mt-2 text-xs text-[#9A5A44]">
                  Không tìm thấy cơ sở ACTIVE tương ứng; facilityId hiện tại
                  vẫn được giữ nguyên khi lưu.
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="department-name"
                className="text-xs font-semibold text-[#263B45]"
              >
                Tên khoa/phòng <span className="text-[#d85f66]">*</span>
              </label>
              <input
                id="department-name"
                name="name"
                type="text"
                required
                maxLength={150}
                value={name}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={
                  fieldErrors.name ? "department-name-error" : undefined
                }
                onChange={(event) => {
                  setName(event.target.value);
                  clearFieldError("name");
                }}
                className={fieldClassName}
              />
              <div className="mt-1.5 flex items-start justify-between gap-3">
                {fieldErrors.name ? (
                  <p
                    id="department-name-error"
                    role="alert"
                    className="text-xs font-medium text-[#d85f66]"
                  >
                    {fieldErrors.name}
                  </p>
                ) : (
                  <span />
                )}
                <span className="shrink-0 text-[11px] text-[#82949A]">
                  {name.length}/150
                </span>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="department-description"
                className="text-xs font-semibold text-[#263B45]"
              >
                Mô tả
              </label>
              <textarea
                id="department-description"
                name="description"
                maxLength={500}
                rows={5}
                value={description}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={
                  fieldErrors.description
                    ? "department-description-error"
                    : undefined
                }
                onChange={(event) => {
                  setDescription(event.target.value);
                  clearFieldError("description");
                }}
                className={`${fieldClassName} h-auto min-h-28 resize-y py-3 leading-6`}
              />
              <div className="mt-1.5 flex items-start justify-between gap-3">
                {fieldErrors.description ? (
                  <p
                    id="department-description-error"
                    role="alert"
                    className="text-xs font-medium text-[#d85f66]"
                  >
                    {fieldErrors.description}
                  </p>
                ) : (
                  <span />
                )}
                <span className="shrink-0 text-[11px] text-[#82949A]">
                  {description.length}/500
                </span>
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#f1d8d8] bg-[#fff8f8] px-4 py-3 text-sm leading-5 text-[#9A5A5A] sm:col-span-2"
              >
                <AlertCircle
                  aria-hidden="true"
                  size={17}
                  className="mt-0.5 shrink-0"
                />
                <span>{submitError}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-[#EDF2F2] bg-[#F8FBFB] px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
            <button
              type="button"
              disabled={submitting}
              onClick={() => router.push(`/departments/${encodeURIComponent(id)}`)}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-medium text-[#617780] transition-colors hover:bg-[#F1F5F6] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#397B8C] px-4 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(57,123,140,0.18)] transition-colors hover:bg-[#2F6878] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    aria-hidden="true"
                    size={16}
                    className="animate-spin"
                  />
                  Đang lưu...
                </>
              ) : (
                "Lưu thay đổi"
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
