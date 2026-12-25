"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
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
  PageContainer,
  PageHeader,
} from "@/components/shared";
import {
  createFacility,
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

function errorText(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi tạo cơ sở y tế. Vui lòng thử lại.";
  }
  if (error.status === 400) {
    return error.message || "Thông tin cơ sở y tế không hợp lệ.";
  }
  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền tạo cơ sở y tế hoặc tổ chức nằm ngoài phạm vi quản lý.";
  }
  if (error.status === 404) {
    return "Không tìm thấy tổ chức được chọn hoặc tổ chức không còn hoạt động.";
  }
  if (error.status === 409) {
    return error.message || "Tên cơ sở đã tồn tại trong tổ chức đã chọn.";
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

function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export function CreateFacilityPage() {
  const router = useRouter();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [organizationsLoading, setOrganizationsLoading] = useState(true);
  const [organizationsError, setOrganizationsError] = useState<string | null>(
    null,
  );
  const [organizationRetry, setOrganizationRetry] = useState(0);
  const [organizationId, setOrganizationId] = useState("");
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
    getAllActiveOrganizations()
      .then((result) => {
        if (!active) return;
        const activeOrganizations = result.filter(
          (organization) => organization.status === "ACTIVE",
        );
        setOrganizations(activeOrganizations);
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
  }, [organizationRetry]);

  function clearFieldError(field: keyof FacilityRequest) {
    setFieldErrors((current) => {
      if (!(field in current)) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setSubmitError(null);
  }

  function retryOrganizations() {
    setOrganizationsLoading(true);
    setOrganizationsError(null);
    setOrganizations([]);
    setOrganizationId("");
    setOrganizationRetry((current) => current + 1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitGuard.current) return;

    const trimmedName = name.trim();
    const trimmedAddress = address.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const selectedOrganization = organizations.find(
      (organization) =>
        organization.id === organizationId &&
        organization.status === "ACTIVE",
    );
    const nextErrors: FieldErrors = {};

    if (!isUuid(organizationId) || !selectedOrganization) {
      nextErrors.organizationId = "Vui lòng chọn tổ chức đang hoạt động.";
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
    if (!selectedOrganization) {
      return;
    }

    submitGuard.current = true;
    setSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);

    try {
      const response = await createFacility({
        organizationId: selectedOrganization.id,
        name: trimmedName,
        address: trimmedAddress,
        email: trimmedEmail || null,
        phone: trimmedPhone || null,
      });
      const createdFacilityId = response.data?.id;
      if (!isUuid(createdFacilityId)) {
        setSubmitError(
          "Backend không trả về ID cơ sở hợp lệ. Vui lòng kiểm tra danh sách trước khi tiếp tục.",
        );
        return;
      }
      router.push(`/facilities/${encodeURIComponent(createdFacilityId)}`);
    } catch (error) {
      setFieldErrors(fieldErrorsFromApi(error));
      setSubmitError(errorText(error));
    } finally {
      submitGuard.current = false;
      setSubmitting(false);
    }
  }

  const noActiveOrganizations =
    !organizationsLoading &&
    !organizationsError &&
    organizations.length === 0;

  return (
    <PageContainer>
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Quản trị hệ thống" },
          { label: "Cơ sở y tế", href: "/facilities" },
          { label: "Tạo mới" },
        ]}
      />
      <PageHeader
        eyebrow="Quản trị hệ thống"
        title="Tạo cơ sở y tế"
        description="Nhập thông tin cơ sở và chọn tổ chức đang hoạt động trực thuộc."
        actions={
          <Link
            href="/facilities"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] shadow-[0_4px_12px_rgba(38,59,69,0.04)] transition-colors hover:bg-[#F1F5F6] sm:self-auto"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Quay lại danh sách
          </Link>
        }
      />

      {organizationsError ? (
        <ErrorState
          title="Không thể tải danh sách tổ chức"
          description={organizationsError}
          onRetry={retryOrganizations}
          retryLabel="Thử tải lại"
        />
      ) : (
        <FormSection
          title="Thông tin cơ sở y tế"
          description="Tên, địa chỉ và tổ chức trực thuộc là bắt buộc"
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
                className="sm:col-span-2"
              >
                {(controlProps) => (
                  <select
                    {...controlProps}
                    name="organizationId"
                    value={organizationId}
                    disabled={
                      submitting ||
                      organizationsLoading ||
                      noActiveOrganizations
                    }
                    onChange={(event) => {
                      setOrganizationId(event.target.value);
                      clearFieldError("organizationId");
                    }}
                    className={fieldClassName}
                  >
                    <option value="">
                      {organizationsLoading
                        ? "Đang tải tổ chức..."
                        : noActiveOrganizations
                          ? "Không có tổ chức ACTIVE để chọn"
                          : "Chọn tổ chức"}
                    </option>
                    {organizations.map((organization) => (
                      <option key={organization.id} value={organization.id}>
                        {organization.name}
                      </option>
                    ))}
                  </select>
                )}
              </FormField>

              {noActiveOrganizations && (
                <p
                  role="status"
                  className="text-xs text-[#9A5A44] sm:col-span-2"
                >
                  Hiện không có tổ chức ACTIVE. Không thể tạo cơ sở y tế.
                </p>
              )}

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
                    placeholder="Nhập tên cơ sở y tế"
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
                    placeholder="Nhập địa chỉ cơ sở"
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
                    placeholder="contact@example.com"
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
                    placeholder="02412345678"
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
                onClick={() => router.push("/facilities")}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-medium text-[#617780] transition-colors hover:bg-[#F1F5F6] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={
                  submitting ||
                  organizationsLoading ||
                  noActiveOrganizations
                }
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
                  "Tạo cơ sở y tế"
                )}
              </button>
            </FormActions>
          </form>
        </FormSection>
      )}
    </PageContainer>
  );
}
