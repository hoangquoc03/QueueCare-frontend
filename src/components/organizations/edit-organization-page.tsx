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
  getOrganization,
  updateOrganization,
  type Organization,
  type OrganizationRequest,
} from "@/lib/api/organizations-api";

const fieldClassName =
  "mt-1.5 h-11 w-full rounded-xl border border-[#DCE8E8] bg-[#F8FBFB] px-3 text-sm text-[#263B45] outline-none transition focus:border-[#397B8C] focus:bg-white focus:ring-2 focus:ring-[#397B8C]/10 disabled:cursor-not-allowed disabled:opacity-65";

type FieldErrors = Partial<Record<keyof OrganizationRequest, string>>;

function loadErrorText(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi tải tổ chức. Vui lòng thử lại.";
  }
  if (error.status === 400) {
    return "Mã tổ chức không đúng định dạng.";
  }
  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền xem tổ chức này.";
  }
  if (error.status === 404) {
    return "Không tìm thấy tổ chức hoặc tổ chức không còn khả dụng.";
  }
  if (error.status >= 500) {
    return "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.";
  }
  return error.message;
}

function submitErrorText(error: unknown) {
  if (!(error instanceof ApiClientError)) {
    return "Đã xảy ra lỗi khi cập nhật tổ chức. Vui lòng thử lại.";
  }
  if (error.status === 400) {
    return error.message || "Thông tin gửi lên không hợp lệ.";
  }
  if (error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (error.status === 403) {
    return "Bạn không có quyền cập nhật tổ chức này.";
  }
  if (error.status === 404) {
    return "Không tìm thấy tổ chức hoặc tổ chức không còn khả dụng.";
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

function EditSkeleton() {
  return (
    <div className="space-y-5" aria-label="Đang tải thông tin tổ chức">
      <div className="h-4 w-72 max-w-full animate-pulse rounded bg-[#DDEFEA]" />
      <section className="rounded-2xl border border-[#DCE8E8] bg-white p-5 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-7">
        <div className="h-5 w-56 animate-pulse rounded bg-[#E4EDF6]" />
        <div className="mt-6 h-11 animate-pulse rounded-xl bg-[#DDEFEA]" />
        <div className="mt-5 h-11 animate-pulse rounded-xl bg-[#DDEFEA]" />
        <div className="mt-5 h-11 animate-pulse rounded-xl bg-[#E4EDF6]" />
      </section>
    </div>
  );
}

function Breadcrumbs({ id }: { id: string }) {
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
      <Link
        href={`/organizations/${encodeURIComponent(id)}`}
        className="transition-colors hover:text-[#397B8C]"
      >
        Chi tiết tổ chức
      </Link>
      <ChevronRight aria-hidden="true" size={13} />
      <span aria-current="page" className="font-medium text-[#397B8C]">
        Chỉnh sửa
      </span>
    </nav>
  );
}

function RequestError({
  message,
  notFound,
  detailHref,
  onRetry,
}: {
  message: string;
  notFound: boolean;
  detailHref: string;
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
        {notFound ? "Không tìm thấy tổ chức" : "Không thể tải tổ chức"}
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
          href={detailHref}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] transition-colors hover:bg-[#F1F5F6]"
        >
          <ArrowLeft aria-hidden="true" size={15} />
          {notFound ? "Quay lại danh sách" : "Quay lại chi tiết"}
        </Link>
      </div>
    </section>
  );
}

export function EditOrganizationPage({ id }: { id: string }) {
  const router = useRouter();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitGuard = useRef(false);

  useEffect(() => {
    let active = true;
    getOrganization(id)
      .then((response) => {
        if (!active) return;
        setOrganization(response.data);
        setName(response.data.name);
        setEmail(response.data.email ?? "");
        setPhone(response.data.phone ?? "");
        setLoadError(null);
        setNotFound(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setOrganization(null);
        setLoadError(loadErrorText(error));
        setNotFound(
          error instanceof ApiClientError && error.status === 404,
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, retryKey]);

  function retryLoad() {
    setLoading(true);
    setOrganization(null);
    setLoadError(null);
    setNotFound(false);
    setRetryKey((current) => current + 1);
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
    if (submitGuard.current || !organization) return;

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
    if (trimmedPhone && !/^\+?[0-9][0-9 ()-]{6,19}$/.test(trimmedPhone)) {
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
      await updateOrganization(id, {
        name: trimmedName,
        email: trimmedEmail || null,
        phone: trimmedPhone || null,
      });
      const detailPath = `/organizations/${encodeURIComponent(id)}`;
      router.push(detailPath);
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

  if (!organization || loadError) {
    return (
      <div className="space-y-5">
        <Breadcrumbs id={id} />
        <RequestError
          message={loadError ?? "Không tìm thấy tổ chức cần chỉnh sửa."}
          notFound={notFound}
          detailHref={notFound ? "/organizations" : `/organizations/${encodeURIComponent(id)}`}
          onRetry={retryLoad}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      <Breadcrumbs id={id} />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#397B8C]">
            Quản trị hệ thống
          </p>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#263B45] sm:text-[26px]">
            Chỉnh sửa tổ chức
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[#617780]">
            Cập nhật thông tin của {organization.name}.
          </p>
        </div>
        <Link
          href={`/organizations/${encodeURIComponent(id)}`}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[#DCE8E8] bg-white px-4 text-sm font-semibold text-[#397B8C] shadow-[0_4px_12px_rgba(38,59,69,0.04)] transition-colors hover:bg-[#F1F5F6] sm:self-auto"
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
              Thông tin tổ chức
            </h2>
            <p className="mt-0.5 text-xs text-[#617780]">
              Các thay đổi sẽ được lưu trực tiếp vào hệ thống
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
            <div className="sm:col-span-2">
              <label
                htmlFor="organization-name"
                className="text-xs font-semibold text-[#263B45]"
              >
                Tên tổ chức <span className="text-[#d85f66]">*</span>
              </label>
              <input
                id="organization-name"
                name="name"
                type="text"
                required
                maxLength={150}
                value={name}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={
                  fieldErrors.name ? "organization-name-error" : undefined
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
                    id="organization-name-error"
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
                htmlFor="organization-email"
                className="text-xs font-semibold text-[#263B45]"
              >
                Email
              </label>
              <input
                id="organization-email"
                name="email"
                type="email"
                maxLength={254}
                value={email}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={
                  fieldErrors.email ? "organization-email-error" : undefined
                }
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearFieldError("email");
                }}
                className={fieldClassName}
              />
              {fieldErrors.email && (
                <p
                  id="organization-email-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#d85f66]"
                >
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="organization-phone"
                className="text-xs font-semibold text-[#263B45]"
              >
                Số điện thoại
              </label>
              <input
                id="organization-phone"
                name="phone"
                type="tel"
                maxLength={21}
                value={phone}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={
                  fieldErrors.phone ? "organization-phone-error" : undefined
                }
                onChange={(event) => {
                  setPhone(event.target.value);
                  clearFieldError("phone");
                }}
                className={fieldClassName}
              />
              {fieldErrors.phone && (
                <p
                  id="organization-phone-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#d85f66]"
                >
                  {fieldErrors.phone}
                </p>
              )}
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
              onClick={() => router.push(`/organizations/${encodeURIComponent(id)}`)}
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
