"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  LoaderCircle,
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
  createOrganization,
  type CreateOrganizationRequest,
} from "@/lib/api/organizations-api";

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#DCE8E8] bg-[#F8FBFB] px-3 text-sm text-[#263B45] outline-none transition focus:border-[#397B8C] focus:bg-white focus:ring-2 focus:ring-[#397B8C]/10 disabled:cursor-not-allowed disabled:opacity-65";

type FieldErrors = Partial<
  Record<keyof CreateOrganizationRequest, string>
>;

function errorText(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi tạo tổ chức. Vui lòng thử lại.";
  }
  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền tạo tổ chức.";
  }
  if (error.status === 409) {
    return (
      error.message ||
      "Tên tổ chức hoặc email đã được sử dụng. Vui lòng kiểm tra lại."
    );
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
      fieldError.field === "name" ||
      fieldError.field === "email" ||
      fieldError.field === "phone"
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

export function CreateOrganizationPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitGuard = useRef(false);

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

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const nextErrors: FieldErrors = {};

    if (!trimmedName) {
      nextErrors.name = "Vui lòng nhập tên tổ chức.";
    } else if (trimmedName.length > 150) {
      nextErrors.name = "Tên tổ chức không được vượt quá 150 ký tự.";
    }
    if (trimmedEmail.length > 254) {
      nextErrors.email = "Email không được vượt quá 254 ký tự.";
    } else if (
      trimmedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ) {
      nextErrors.email = "Email không đúng định dạng.";
    }
    if (
      trimmedPhone &&
      !/^\+?[0-9][0-9 ()-]{6,19}$/.test(trimmedPhone)
    ) {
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
      const response = await createOrganization({
        name: trimmedName,
        email: trimmedEmail || null,
        phone: trimmedPhone || null,
      });
      const createdOrganizationId = response.data?.id;
      if (!isUuid(createdOrganizationId)) {
        setSubmitError(
          "Backend không trả về ID tổ chức hợp lệ. Vui lòng tải lại danh sách trước khi tiếp tục.",
        );
        return;
      }

      router.push(
        `/organizations/${encodeURIComponent(createdOrganizationId)}`,
      );
    } catch (error) {
      setFieldErrors(fieldErrorsFromApi(error));
      setSubmitError(errorText(error));
    } finally {
      submitGuard.current = false;
      setSubmitting(false);
    }
  }

  return (
    <PageContainer>
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Quản trị hệ thống" },
          { label: "Tổ chức", href: "/organizations" },
          { label: "Tạo mới" },
        ]}
      />

      <PageHeader
        eyebrow="Quản trị hệ thống"
        title="Tạo tổ chức mới"
        description="Nhập thông tin tổ chức cần quản lý trong hệ thống QUEUECARE."
        actions={
          <Link
            href="/organizations"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] shadow-[0_4px_12px_rgba(38,59,69,0.04)] transition-colors hover:bg-[#F1F5F6] sm:self-auto"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Quay lại danh sách
          </Link>
        }
      />

      <FormSection
        title="Thông tin tổ chức"
        description="Tên tổ chức là trường bắt buộc"
        icon={Building2}
        contentClassName="!p-0"
      >
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
            <FormField
              id="organization-name"
              label="Tên tổ chức"
              required
              error={fieldErrors.name}
              helperText={
                <span className="block text-right text-[11px] text-[#82949A]">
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
                  placeholder="Nhập tên tổ chức"
                  onChange={(event) => {
                    setName(event.target.value);
                    updateField("name");
                  }}
                  className={fieldClassName}
                />
              )}
            </FormField>

            <FormField
              id="organization-email"
              label="Email"
              error={fieldErrors.email}
              className="sm:col-span-2"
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
                    updateField("email");
                  }}
                  className={fieldClassName}
                />
              )}
            </FormField>

            <FormField
              id="organization-phone"
              label="Số điện thoại"
              error={fieldErrors.phone}
              className="sm:col-span-2"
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
                    updateField("phone");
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
              onClick={() => router.push("/organizations")}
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
                  Đang tạo...
                </>
              ) : (
                "Tạo tổ chức"
              )}
            </button>
          </FormActions>
        </form>
      </FormSection>
    </PageContainer>
  );
}
