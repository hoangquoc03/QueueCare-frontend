"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import { ApiClientError } from "@/lib/api/api-client";
import {
  Breadcrumb,
  FormActions,
  FormField,
  FormSection,
  PageContainer,
  PageHeader,
} from "@/components/shared";
import {
  createDepartment,
} from "@/lib/api/departments-api";
import { getAllActiveFacilities, type Facility } from "@/lib/api/facilities-api";

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#DCE8E8] bg-[#F8FBFB] px-3 text-sm text-[#263B45] outline-none transition focus:border-[#397B8C] focus:bg-white focus:ring-2 focus:ring-[#397B8C]/10 disabled:cursor-not-allowed disabled:opacity-65";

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
    <PageContainer>
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Khoa phòng", href: "/departments" },
          { label: "Tạo khoa/phòng" },
        ]}
      />

      <PageHeader
        eyebrow="Quản trị hệ thống"
        title="Tạo khoa/phòng mới"
        description="Chọn cơ sở y tế và nhập thông tin khoa/phòng cần tạo."
        actions={
          <Link
            href="/departments"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] shadow-[0_4px_12px_rgba(38,59,69,0.04)] transition-colors hover:bg-[#F1F5F6] sm:self-auto"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Quay lại danh sách
          </Link>
        }
      />

      <FormSection
        title="Thông tin khoa/phòng"
        description="Các trường có dấu * là bắt buộc"
        icon={Building2}
        contentClassName="!p-0"
      >
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
            <FormField
              id="department-facility"
              label="Cơ sở trực thuộc"
              required
              error={fieldErrors.facilityId}
              className="sm:col-span-2"
            >
              {(controlProps) => (
                <select
                  {...controlProps}
                  name="facilityId"
                  value={facilityId}
                  disabled={
                    facilityLoading ||
                    Boolean(facilityError) ||
                    noActiveFacilities ||
                    submitting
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
              )}
            </FormField>
            {facilityLoading && (
              <p role="status" className="-mt-4 text-xs text-[#617780] sm:col-span-2">
                Đang tải danh sách cơ sở y tế...
              </p>
            )}
            {facilityError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#f1d8d8] bg-[#fff8f8] px-3 py-2.5 text-xs text-[#9A5A5A] sm:col-span-2"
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
              <p role="status" className="-mt-4 text-xs text-[#9A5A44] sm:col-span-2">
                Hiện không có cơ sở ACTIVE để tạo khoa/phòng.
              </p>
            )}

            <FormField
              id="department-name"
              label="Tên khoa/phòng"
              required
              error={fieldErrors.name}
              helperText={
                <span
                  className={`block text-right text-[11px] ${
                    name.length > 150 ? "text-[#d85f66]" : "text-[#82949A]"
                  }`}
                >
                  {name.length}/150
                </span>
              }
              className="sm:col-span-2"
            >
              {(controlProps) => (
                <input
                  {...controlProps}
                  name="name"
                  type="text"
                  maxLength={150}
                  value={name}
                  disabled={submitting}
                  placeholder="Nhập tên khoa/phòng"
                  onChange={(event) => {
                    setName(event.target.value);
                    updateField("name");
                  }}
                  className={fieldClassName}
                />
              )}
            </FormField>

            <FormField
              id="department-description"
              label="Mô tả"
              error={fieldErrors.description}
              helperText={
                <span
                  className={`block text-right text-[11px] ${
                    description.length > 500
                      ? "text-[#d85f66]"
                      : "text-[#82949A]"
                  }`}
                >
                  {description.length}/500
                </span>
              }
              className="sm:col-span-2"
            >
              {(controlProps) => (
                <textarea
                  {...controlProps}
                  name="description"
                  maxLength={500}
                  rows={5}
                  value={description}
                  disabled={submitting}
                  placeholder="Mô tả ngắn về chức năng của khoa/phòng"
                  onChange={(event) => {
                    setDescription(event.target.value);
                    updateField("description");
                  }}
                  className={`${fieldClassName} h-auto min-h-28 resize-y py-3 leading-6`}
                />
              )}
            </FormField>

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

          <FormActions className="bg-[#F8FBFB]">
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
          </FormActions>
        </form>
      </FormSection>
    </PageContainer>
  );
}
