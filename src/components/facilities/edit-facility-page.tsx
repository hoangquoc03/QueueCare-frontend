"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  LoaderCircle,
} from "lucide-react";
import { ApiClientError } from "@/lib/api/api-client";
import {
  Breadcrumb,
  ErrorState,
  FormActions,
  FormField,
  FormSection,
  LoadingState,
  PageContainer,
  PageHeader,
} from "@/components/shared";
import {
  getFacility,
  updateFacility,
  type Facility,
  type FacilityRequest,
} from "@/lib/api/facilities-api";
import {
  getAllActiveOrganizations,
  type Organization,
} from "@/lib/api/organizations-api";

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#DCE8E8] bg-[#F8FBFB] px-3 text-sm text-[#263B45] outline-none transition focus:border-[#397B8C] focus:bg-white focus:ring-2 focus:ring-[#397B8C]/10 disabled:cursor-not-allowed disabled:opacity-65";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9][0-9 ()-]{6,19}$/;
type FieldErrors = Partial<Record<keyof FacilityRequest, string>>;

function loadErrorText(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi tải cơ sở y tế. Vui lòng thử lại.";
  }
  if (error.status === 400) {
    return "Mã cơ sở y tế không đúng định dạng.";
  }
  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền xem cơ sở y tế này.";
  }
  if (error.status === 404) {
    return "Không tìm thấy cơ sở y tế hoặc cơ sở không còn hoạt động.";
  }
  if (error.status >= 500) {
    return "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.";
  }
  return error.message;
}

function submitErrorText(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi cập nhật cơ sở y tế. Vui lòng thử lại.";
  }
  if (error.status === 400) {
    return error.message || "Thông tin cơ sở y tế không hợp lệ.";
  }
  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền cập nhật cơ sở y tế hoặc cơ sở nằm ngoài phạm vi quản lý.";
  }
  if (error.status === 404) {
    return "Không tìm thấy cơ sở y tế hoặc tổ chức trực thuộc không còn khả dụng.";
  }
  if (error.status === 409) {
    return error.message || "Tên cơ sở đã tồn tại trong tổ chức này.";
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
      fieldError.field === "organizationId" ||
      fieldError.field === "name" ||
      fieldError.field === "address" ||
      fieldError.field === "email" ||
      fieldError.field === "phone"
    ) {
      result[fieldError.field] = fieldError.message;
    }
  }
  return result;
}

function EditSkeleton() {
  return (
    <PageContainer>
      <LoadingState label="Đang tải thông tin cơ sở y tế...">
        <div className="space-y-5">
          <div className="h-4 w-72 max-w-full animate-pulse rounded bg-[#DDEFEA]" />
          <section className="rounded-2xl border border-[#DCE8E8] bg-white p-5 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-7">
            <div className="h-5 w-56 animate-pulse rounded bg-[#E4EDF6]" />
            <div className="mt-6 h-11 animate-pulse rounded-xl bg-[#DDEFEA]" />
            <div className="mt-5 h-11 animate-pulse rounded-xl bg-[#DDEFEA]" />
            <div className="mt-5 h-11 animate-pulse rounded-xl bg-[#E4EDF6]" />
          </section>
        </div>
      </LoadingState>
    </PageContainer>
  );
}

export function EditFacilityPage({ id }: { id: string }) {
  const router = useRouter();
  const [facility, setFacility] = useState<Facility | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [organizationsLoading, setOrganizationsLoading] = useState(true);
  const [organizationsError, setOrganizationsError] = useState<string | null>(
    null,
  );

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitGuard = useRef(false);

  useEffect(() => {
    let active = true;
    getFacility(id)
      .then((response) => {
        if (!active) return;
        setFacility(response.data);
        setName(response.data.name ?? "");
        setAddress(response.data.address ?? "");
        setEmail(response.data.email ?? "");
        setPhone(response.data.phone ?? "");
        setLoadError(null);
        setNotFound(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setFacility(null);
        setLoadError(loadErrorText(error));
        setNotFound(error instanceof ApiClientError && error.status === 404);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, retryKey]);

  useEffect(() => {
    let active = true;
    getAllActiveOrganizations()
      .then((result) => {
        if (!active) return;
        setOrganizations(
          result.filter((organization) => organization.status === "ACTIVE"),
        );
        setOrganizationsError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setOrganizations([]);
        setOrganizationsError(
          error instanceof ApiClientError
            ? error.message
            : "Không thể tải danh sách tổ chức.",
        );
      })
      .finally(() => {
        if (active) setOrganizationsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryKey]);

  function retryLoad() {
    setLoading(true);
    setFacility(null);
    setLoadError(null);
    setNotFound(false);
    setOrganizationsLoading(true);
    setOrganizationsError(null);
    setOrganizations([]);
    setRetryKey((current) => current + 1);
  }

  function clearFieldError(field: keyof FacilityRequest) {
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
    if (submitGuard.current || !facility) return;

    const trimmedName = name.trim();
    const trimmedAddress = address.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const nextErrors: FieldErrors = {};

    if (!UUID_PATTERN.test(facility.organizationId)) {
      nextErrors.organizationId = "ID tổ chức không đúng định dạng.";
    }
    if (!trimmedName) {
      nextErrors.name = "Vui lòng nhập tên cơ sở y tế.";
    } else if (trimmedName.length > 150) {
      nextErrors.name = "Tên cơ sở y tế không được vượt quá 150 ký tự.";
    }
    if (!trimmedAddress) {
      nextErrors.address = "Vui lòng nhập địa chỉ.";
    } else if (trimmedAddress.length > 500) {
      nextErrors.address = "Địa chỉ không được vượt quá 500 ký tự.";
    }
    if (trimmedEmail.length > 254) {
      nextErrors.email = "Email không được vượt quá 254 ký tự.";
    } else if (trimmedEmail && !EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Email không đúng định dạng.";
    }
    if (trimmedPhone && !PHONE_PATTERN.test(trimmedPhone)) {
      nextErrors.phone = "Số điện thoại không hợp lệ.";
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
      await updateFacility(id, {
        organizationId: facility.organizationId,
        name: trimmedName,
        address: trimmedAddress,
        email: trimmedEmail || null,
        phone: trimmedPhone || null,
      });
      router.push(`/facilities/${encodeURIComponent(id)}`);
      router.refresh();
    } catch (error) {
      setFieldErrors(fieldErrorsFromApi(error));
      setSubmitError(submitErrorText(error));
    } finally {
      submitGuard.current = false;
      setSubmitting(false);
    }
  }

  if (loading) {
    return <EditSkeleton />;
  }

  if (!facility || loadError) {
    return (
      <PageContainer>
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Quản trị hệ thống" },
            { label: "Cơ sở y tế", href: "/facilities" },
            { label: "Chỉnh sửa" },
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
              {loadError ?? "Không tìm thấy cơ sở y tế cần chỉnh sửa."}
            </p>
            <Link
              href="/facilities"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] transition-colors hover:bg-[#F1F5F6]"
            >
              <ArrowLeft aria-hidden="true" size={15} />
              Quay lại danh sách
            </Link>
          </section>
        ) : (
          <ErrorState
            title="Không thể tải cơ sở y tế"
            description={loadError ?? "Đã xảy ra lỗi khi tải dữ liệu."}
            onRetry={retryLoad}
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

  const organization = organizations.find(
    (item) =>
      item.id === facility.organizationId && item.status === "ACTIVE",
  );
  const organizationMissing =
    !organizationsLoading &&
    !organizationsError &&
    organization === undefined;

  return (
    <PageContainer>
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Quản trị hệ thống" },
          { label: "Cơ sở y tế", href: "/facilities" },
          {
            label: "Chi tiết cơ sở y tế",
            href: `/facilities/${encodeURIComponent(id)}`,
          },
          { label: "Chỉnh sửa" },
        ]}
      />
      <PageHeader
        eyebrow="Quản trị hệ thống"
        title="Chỉnh sửa cơ sở y tế"
        description={`Cập nhật thông tin của ${facility.name}. Tổ chức trực thuộc không thể thay đổi.`}
        actions={
          <Link
            href={`/facilities/${encodeURIComponent(id)}`}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] shadow-[0_4px_12px_rgba(38,59,69,0.04)] transition-colors hover:bg-[#F1F5F6] sm:self-auto"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Quay lại chi tiết
          </Link>
        }
      />

      {(organizationsError || organizationMissing) && (
        <p
          role="status"
          className="rounded-xl border border-[#f0dfc8] bg-[#fffaf2] px-4 py-3 text-xs leading-5 text-[#866b45]"
        >
          {organizationsError
            ? `Không tải được danh sách tổ chức. organizationId hiện tại vẫn được giữ nguyên trong yêu cầu cập nhật. ${organizationsError}`
            : "Tổ chức trực thuộc hiện không còn trong danh sách ACTIVE. Không tự động chuyển cơ sở sang tổ chức khác; organizationId hiện tại sẽ được giữ nguyên."}
        </p>
      )}

      <FormSection
        title="Thông tin cơ sở y tế"
        description="Tổ chức trực thuộc được giữ nguyên theo dữ liệu hiện tại"
        icon={Building2}
        contentClassName="!p-0"
      >
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
            <FormField
              id="facility-organization"
              label="Tổ chức trực thuộc"
              required
              error={fieldErrors.organizationId}
              helperText={
                organizationsLoading
                  ? "Đang tra cứu tổ chức ACTIVE..."
                  : organization
                    ? `ID: ${facility.organizationId}`
                    : `ID được giữ nguyên: ${facility.organizationId}`
              }
              className="sm:col-span-2"
            >
              {(controlProps) => (
                <input
                  {...controlProps}
                  name="organizationId"
                  type="text"
                  readOnly
                  value={
                    organization?.name ??
                    (organizationsLoading
                      ? "Đang tra cứu..."
                      : "Không xác định")
                  }
                  className={`${fieldClassName} cursor-not-allowed`}
                />
              )}
            </FormField>

            <FormField
              id="facility-name"
              label="Tên cơ sở y tế"
              required
              error={fieldErrors.name}
              helperText={
                <span className="block text-right text-[11px] text-[#82949A]">
                  {name.length}/150
                </span>
              }
            >
              {(controlProps) => (
                <input
                  {...controlProps}
                  name="name"
                  type="text"
                  maxLength={150}
                  value={name}
                  disabled={submitting}
                  onChange={(event) => {
                    setName(event.target.value);
                    clearFieldError("name");
                  }}
                  className={fieldClassName}
                />
              )}
            </FormField>

            <FormField
              id="facility-address"
              label="Địa chỉ"
              required
              error={fieldErrors.address}
              helperText={
                <span className="block text-right text-[11px] text-[#82949A]">
                  {address.length}/500
                </span>
              }
            >
              {(controlProps) => (
                <input
                  {...controlProps}
                  name="address"
                  type="text"
                  maxLength={500}
                  value={address}
                  disabled={submitting}
                  onChange={(event) => {
                    setAddress(event.target.value);
                    clearFieldError("address");
                  }}
                  className={fieldClassName}
                />
              )}
            </FormField>

            <FormField
              id="facility-email"
              label="Email"
              error={fieldErrors.email}
              helperText={
                <span className="block text-right text-[11px] text-[#82949A]">
                  {email.length}/254
                </span>
              }
            >
              {(controlProps) => (
                <input
                  {...controlProps}
                  name="email"
                  type="email"
                  maxLength={254}
                  value={email}
                  disabled={submitting}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    clearFieldError("email");
                  }}
                  className={fieldClassName}
                />
              )}
            </FormField>

            <FormField
              id="facility-phone"
              label="Số điện thoại"
              error={fieldErrors.phone}
              helperText="Ví dụ: +84 24 1234 5678"
            >
              {(controlProps) => (
                <input
                  {...controlProps}
                  name="phone"
                  type="tel"
                  maxLength={21}
                  value={phone}
                  disabled={submitting}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    clearFieldError("phone");
                  }}
                  className={fieldClassName}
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
              onClick={() => router.push(`/facilities/${encodeURIComponent(id)}`)}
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
          </FormActions>
        </form>
      </FormSection>
    </PageContainer>
  );
}
