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
  createDepartment,
  getAllActiveFacilities,
  type Facility,
} from "@/lib/api/departments-api";

const fieldClassName =
  "mt-1.5 h-11 w-full rounded-xl border border-[#DCE8E8] bg-[#F8FBFB] px-3 text-sm text-[#263B45] outline-none transition focus:border-[#397B8C] focus:bg-white focus:ring-2 focus:ring-[#397B8C]/10 disabled:cursor-not-allowed disabled:opacity-65";

type FieldErrors = Partial<Record<"facilityId" | "name" | "description", string>>;

function errorText(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi tạo khoa/phòng. Vui lòng thử lại.";
  }

  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền tạo khoa/phòng.";
  }
  if (error.status === 409) {
    return "Khoa/phòng đã tồn tại trong cơ sở đã chọn.";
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
    if (
      fieldError.field === "facilityId" ||
      fieldError.field === "name" ||
      fieldError.field === "description"
    ) {
      result[fieldError.field] = fieldError.message;
    }
  }
  return result;
}

function isUuid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}

export function CreateDepartmentPage() {
  const router = useRouter();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [facilityLoading, setFacilityLoading] = useState(true);
  const [facilityError, setFacilityError] = useState<string | null>(null);
  const [facilityRetry, setFacilityRetry] = useState(0);
  const [facilityId, setFacilityId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitGuard = useRef(false);

  useEffect(() => {
    let active = true;
    getAllActiveFacilities()
      .then((result) => {
        if (active) {
          setFacilities(result.filter((facility) => facility.status === "ACTIVE"));
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setFacilityError(
            error instanceof ApiClientError
              ? error.message
              : "Không thể tải danh sách cơ sở y tế. Vui lòng thử lại.",
          );
        }
      })
      .finally(() => {
        if (active) setFacilityLoading(false);
      });

    return () => {
      active = false;
    };
  }, [facilityRetry]);

  function retryFacilities() {
    setFacilityLoading(true);
    setFacilityError(null);
    setFacilities([]);
    setFacilityId("");
    setFacilityRetry((current) => current + 1);
  }

  function updateField<K extends keyof FieldErrors>(field: K) {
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
    if (submitGuard.current) return;

    const selectedFacility = facilities.find(
      (facility) => facility.id === facilityId,
    );
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const nextErrors: FieldErrors = {};

    if (!selectedFacility) {
      nextErrors.facilityId = "Vui lòng chọn cơ sở y tế đang hoạt động.";
    }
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
    if (!selectedFacility) return;

    submitGuard.current = true;
    setSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);

    try {
      const response = await createDepartment({
        facilityId: selectedFacility.id,
        name: trimmedName,
        description: trimmedDescription || "",
      });
      const newDepartmentId = response.data?.id;
      router.push(
        isUuid(newDepartmentId)
          ? `/departments/${encodeURIComponent(newDepartmentId)}`
          : "/departments",
      );
    } catch (error) {
      setFieldErrors(fieldErrorsFromApi(error));
      setSubmitError(errorText(error));
    } finally {
      submitGuard.current = false;
      setSubmitting(false);
    }
  }

  const noActiveFacilities =
    !facilityLoading && !facilityError && facilities.length === 0;
  const submitDisabled =
    submitting ||
    facilityLoading ||
    Boolean(facilityError) ||
    noActiveFacilities;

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
        <Link
          href="/departments"
          className="transition-colors hover:text-[#397B8C]"
        >
          Khoa phòng
        </Link>
        <ChevronRight aria-hidden="true" size={13} />
        <span aria-current="page" className="font-medium text-[#397B8C]">
          Tạo khoa/phòng
        </span>
      </nav>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#397B8C]">
            Quản trị hệ thống
          </p>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#263B45] sm:text-[26px]">
            Tạo khoa/phòng mới
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[#617780]">
            Chọn cơ sở y tế và nhập thông tin khoa/phòng cần tạo.
          </p>
        </div>
        <Link
          href="/departments"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] shadow-[0_4px_12px_rgba(38,59,69,0.04)] transition-colors hover:bg-[#F1F5F6] sm:self-auto"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Quay lại danh sách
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
              Các trường có dấu * là bắt buộc
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
            <div className="sm:col-span-2">
              <label
                htmlFor="department-facility"
                className="text-xs font-semibold text-[#263B45]"
              >
                Cơ sở trực thuộc <span className="text-[#d85f66]">*</span>
              </label>
              <select
                id="department-facility"
                name="facilityId"
                required
                value={facilityId}
                disabled={
                  facilityLoading ||
                  Boolean(facilityError) ||
                  noActiveFacilities ||
                  submitting
                }
                aria-invalid={Boolean(fieldErrors.facilityId)}
                aria-describedby={
                  fieldErrors.facilityId
                    ? "department-facility-error"
                    : undefined
                }
                onChange={(event) => {
                  setFacilityId(event.target.value);
                  updateField("facilityId");
                }}
                className={fieldClassName}
              >
                <option value="">
                  {facilityLoading
                    ? "Đang tải danh sách cơ sở..."
                    : "Chọn cơ sở y tế"}
                </option>
                {facilities.map((facility) => (
                  <option key={facility.id} value={facility.id}>
                    {facility.name}
                  </option>
                ))}
              </select>
              {facilityLoading && (
                <p role="status" className="mt-2 text-xs text-[#617780]">
                  Đang tải danh sách cơ sở y tế...
                </p>
              )}
              {facilityError && (
                <div
                  role="alert"
                  className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#f1d8d8] bg-[#fff8f8] px-3 py-2.5 text-xs text-[#9A5A5A]"
                >
                  <span>{facilityError}</span>
                  <button
                    type="button"
                    onClick={retryFacilities}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e8caca] bg-white px-2.5 font-semibold hover:bg-[#fff0f1]"
                  >
                    <RefreshCw aria-hidden="true" size={13} />
                    Thử lại
                  </button>
                </div>
              )}
              {noActiveFacilities && (
                <p role="status" className="mt-2 text-xs text-[#9A5A44]">
                  Hiện không có cơ sở ACTIVE để tạo khoa/phòng.
                </p>
              )}
              {fieldErrors.facilityId && (
                <p
                  id="department-facility-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#d85f66]"
                >
                  {fieldErrors.facilityId}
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
                placeholder="Nhập tên khoa/phòng"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={
                  fieldErrors.name ? "department-name-error" : undefined
                }
                onChange={(event) => {
                  setName(event.target.value);
                  updateField("name");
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
                <span
                  className={`shrink-0 text-[11px] ${
                    name.length > 150 ? "text-[#d85f66]" : "text-[#82949A]"
                  }`}
                >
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
                placeholder="Mô tả ngắn về chức năng của khoa/phòng"
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={
                  fieldErrors.description
                    ? "department-description-error"
                    : undefined
                }
                onChange={(event) => {
                  setDescription(event.target.value);
                  updateField("description");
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
                <span
                  className={`shrink-0 text-[11px] ${
                    description.length > 500
                      ? "text-[#d85f66]"
                      : "text-[#82949A]"
                  }`}
                >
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
              onClick={() => router.push("/departments")}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-medium text-[#617780] transition-colors hover:bg-[#F1F5F6] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitDisabled}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#397B8C] px-4 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(57,123,140,0.18)] transition-colors hover:bg-[#2F6878] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    aria-hidden="true"
                    size={16}
                    className="animate-spin"
                  />
                  Đang tạo...
                </>
              ) : (
                "Tạo khoa/phòng"
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
