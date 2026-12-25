"use client";

import Link from "next/link";
import { FormEvent, useState, type ReactNode } from "react";
import {
  Eye,
  EyeOff,
  HeartPulse,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import {
  patientRegistrationService,
} from "@/lib/auth/register-service";
import { buildPatientRegistrationPayload } from "@/lib/auth/registration-payload";
import {
  validateRegistration,
  type RegisterFieldErrors,
  type RegisterFormValues,
} from "@/lib/auth/register-validation";
import { ApiClientError } from "@/lib/api/api-client";

const initialValues: RegisterFormValues = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  acceptedTerms: false,
};

function isRegisterField(field: string): field is keyof RegisterFormValues {
  return [
    "fullName",
    "email",
    "phone",
    "password",
    "confirmPassword",
    "acceptedTerms",
  ].includes(field);
}

export function RegisterPage() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<RegisterFieldErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(
    field: keyof RegisterFormValues,
    value: string | boolean,
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSuccessMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setSuccessMessage(null);

    const validationErrors = validateRegistration(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = buildPatientRegistrationPayload({
      email: values.email,
      password: values.password,
      fullName: values.fullName,
      phone: values.phone,
    });

    setIsSubmitting(true);
    try {
      const response = await patientRegistrationService.register(payload);
      setSuccessMessage(response.message);
      setValues(initialValues);
      setErrors({});
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 409) {
        setErrors((current) => ({
          ...current,
          email: error.message,
        }));
      } else if (
        error instanceof ApiClientError &&
        error.fieldErrors.length > 0
      ) {
        const serverErrors: RegisterFieldErrors = {};
        for (const fieldError of error.fieldErrors) {
          if (isRegisterField(fieldError.field)) {
            serverErrors[fieldError.field] =
              fieldError.message;
          }
        }
        setErrors((current) => ({ ...current, ...serverErrors }));
        if (Object.keys(serverErrors).length === 0) {
          setStatus(error.message);
        }
      } else {
        setStatus(
          error instanceof ApiClientError
            ? error.message
            : "Không thể hoàn tất đăng ký. Vui lòng thử lại.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[var(--patient-background)] px-4 py-6 text-[var(--patient-text)] sm:px-6 sm:py-8 lg:flex lg:items-center lg:justify-center lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full border border-white/80 bg-[var(--patient-mint)]/50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-24 size-80 rounded-full border border-white/80 bg-[var(--patient-soft-blue)]/55"
      />

      <section className="relative mx-auto grid w-full max-w-[1060px] overflow-hidden rounded-[28px] border border-[var(--patient-border)] bg-white shadow-[10px_10px_28px_rgba(164,183,187,0.18),-8px_-8px_24px_rgba(255,255,255,0.88)] lg:grid-cols-[0.82fr_1.18fr]">
        <aside className="hidden min-h-[680px] flex-col justify-between border-r border-[var(--patient-border)] bg-[linear-gradient(145deg,var(--patient-soft-blue)_0%,var(--patient-mint)_100%)] p-8 lg:flex">
          <Link
            href="/patient-portal"
            aria-label="QUEUECARE, về trang bệnh nhân"
            className="flex items-center gap-3"
          >
            <span className="patient-soft-raised-sm flex size-12 items-center justify-center rounded-[16px] bg-[var(--patient-mint)] text-[var(--patient-deep-teal)]">
              <HeartPulse aria-hidden="true" size={25} strokeWidth={2} />
            </span>
            <span>
              <span className="block text-[16px] font-bold tracking-[0.12em] text-[var(--patient-deep-teal)]">
                QUEUECARE
              </span>
              <span className="mt-1 block text-[10px] tracking-wide text-[var(--patient-secondary-text)]">
                CHĂM SÓC SỨC KHỎE CỦA BẠN
              </span>
            </span>
          </Link>

          <div className="mx-auto flex size-[250px] items-center justify-center rounded-full border border-white/80 bg-white/35">
            <div className="patient-soft-raised-sm flex size-[150px] items-center justify-center rounded-[44px] bg-white text-[var(--patient-primary)]">
              <HeartPulse aria-hidden="true" size={66} strokeWidth={1.45} />
            </div>
          </div>

          <div className="rounded-[20px] border border-white/70 bg-white/45 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--patient-deep-teal)]">
              <ShieldCheck aria-hidden="true" size={16} className="text-[var(--patient-primary)]" />
              Tài khoản dành cho bệnh nhân
            </div>
            <p className="mt-2 text-[11px] leading-5 text-[#617780]">
              Đăng ký một tài khoản để khám phá cơ sở y tế và bắt đầu hành trình chăm sóc sức khỏe.
            </p>
          </div>
        </aside>

        <div className="p-5 sm:p-8 lg:px-12 lg:py-8">
          <Link
            href="/patient-portal"
            aria-label="QUEUECARE, về trang bệnh nhân"
            className="flex items-center gap-2.5 lg:hidden"
          >
            <span className="patient-soft-raised-sm flex size-10 items-center justify-center rounded-[14px] bg-[var(--patient-mint)] text-[var(--patient-deep-teal)]">
              <HeartPulse aria-hidden="true" size={21} />
            </span>
            <span>
              <span className="block text-[15px] font-bold tracking-[0.1em] text-[var(--patient-deep-teal)]">
                QUEUECARE
              </span>
              <span className="block text-[9px] tracking-wide text-[var(--patient-secondary-text)]">
                CHĂM SÓC SỨC KHỎE CỦA BẠN
              </span>
            </span>
          </Link>

          <div className="mt-6 max-w-[460px] sm:mt-7">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--patient-primary)]">
              TÀI KHOẢN BỆNH NHÂN
            </p>
            <h1 className="mt-2 text-[26px] font-semibold leading-tight text-[var(--patient-deep-teal)] sm:text-[32px]">
              Tạo tài khoản QUEUECARE
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#617780]">
              Điền thông tin để đăng ký tài khoản bệnh nhân.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-5">
              <Field
                id="fullName"
                label="Họ và tên"
                icon={<UserRound aria-hidden="true" size={18} />}
                value={values.fullName}
                placeholder="Nhập họ và tên"
                error={errors.fullName}
                onChange={(value) => updateField("fullName", value)}
              />
              <Field
                id="email"
                label="Email"
                icon={<Mail aria-hidden="true" size={18} />}
                value={values.email}
                placeholder="Nhập địa chỉ email"
                type="email"
                error={errors.email}
                onChange={(value) => updateField("email", value)}
              />
              <Field
                id="phone"
                label="Số điện thoại (không bắt buộc)"
                icon={<Phone aria-hidden="true" size={18} />}
                value={values.phone}
                placeholder="Ví dụ: 0900000001"
                type="tel"
                error={errors.phone}
                onChange={(value) => updateField("phone", value)}
              />

              <PasswordField
                id="password"
                label="Mật khẩu"
                value={values.password}
                placeholder="Tối thiểu 10 ký tự"
                visible={showPassword}
                error={errors.password}
                onToggle={() => setShowPassword((visible) => !visible)}
                onChange={(value) => updateField("password", value)}
              />
              <PasswordField
                id="confirmPassword"
                label="Xác nhận mật khẩu"
                value={values.confirmPassword}
                placeholder="Nhập lại mật khẩu"
                visible={showConfirmPassword}
                error={errors.confirmPassword}
                onToggle={() =>
                  setShowConfirmPassword((visible) => !visible)
                }
                onChange={(value) => updateField("confirmPassword", value)}
              />

              <label className="mt-4 flex items-start gap-2.5 text-xs leading-5 text-[#617780]">
                <input
                  type="checkbox"
                  checked={values.acceptedTerms}
                  onChange={(event) =>
                    updateField("acceptedTerms", event.target.checked)
                  }
                  className="mt-0.5 size-4 shrink-0 accent-[#397B8C]"
                />
                <span>
                  Tôi đồng ý với điều khoản sử dụng và chính sách bảo mật.
                </span>
              </label>
              {errors.acceptedTerms && (
                <p className="mt-1.5 text-[11px] text-[#C76E72]">
                  {errors.acceptedTerms}
                </p>
              )}

              {(status || successMessage) && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`mt-4 rounded-[14px] border px-3.5 py-3 text-xs leading-5 ${
                    successMessage
                      ? "border-[#cfe6dc] bg-[#edf7f2] text-[#35695a]"
                      : "border-[var(--patient-border)] bg-[var(--patient-soft-blue)]/45 text-[#617780]"
                  }`}
                >
                  {successMessage ?? status}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-5 h-12 w-full rounded-full bg-[#397B8C] text-sm font-semibold text-white shadow-[4px_4px_10px_rgba(57,123,140,0.16)] transition hover:bg-[#2F6878] disabled:cursor-not-allowed disabled:bg-[#D2DADC] disabled:text-[#7F8F94] disabled:shadow-none"
              >
                {isSubmitting ? "Đang đăng ký..." : "Đăng ký"}
              </button>

              <p className="mt-4 text-center text-xs text-[#617780]">
                Đã có tài khoản?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[var(--patient-primary)] hover:text-[var(--patient-primary-hover)]"
                >
                  Đăng nhập
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

function Field({
  id,
  label,
  icon,
  value,
  placeholder,
  type = "text",
  error,
  onChange,
}: {
  id: keyof RegisterFormValues;
  label: string;
  icon: ReactNode;
  value: string;
  placeholder: string;
  type?: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label htmlFor={id} className="mt-3 block first:mt-0">
      <span className="mb-1.5 block text-xs font-semibold text-[#405B65]">
        {label}
      </span>
      <span className="patient-soft-inset flex h-11 items-center gap-2.5 rounded-[14px] px-3.5 transition focus-within:ring-2 focus-within:ring-[var(--patient-primary)]/15">
        <span className="shrink-0 text-[var(--patient-primary)]">{icon}</span>
        <input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-sm text-[#617780] outline-none placeholder:text-[#82949A]"
        />
      </span>
      {error && (
        <p className="mt-1.5 text-[11px] text-[#C76E72]">{error}</p>
      )}
    </label>
  );
}

function PasswordField({
  id,
  label,
  value,
  placeholder,
  visible,
  error,
  onToggle,
  onChange,
}: {
  id: keyof RegisterFormValues;
  label: string;
  value: string;
  placeholder: string;
  visible: boolean;
  error?: string;
  onToggle: () => void;
  onChange: (value: string) => void;
}) {
  return (
    <label htmlFor={id} className="mt-3 block">
      <span className="mb-1.5 block text-xs font-semibold text-[#405B65]">
        {label}
      </span>
      <span className="patient-soft-inset flex h-11 items-center gap-2.5 rounded-[14px] px-3.5 transition focus-within:ring-2 focus-within:ring-[var(--patient-primary)]/15">
        <LockKeyhole
          aria-hidden="true"
          size={18}
          className="shrink-0 text-[var(--patient-primary)]"
        />
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-sm text-[#617780] outline-none placeholder:text-[#82949A]"
        />
        <button
          type="button"
          aria-label={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={onToggle}
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-[var(--patient-secondary-text)] transition hover:bg-white hover:text-[var(--patient-deep-teal)]"
        >
          {visible ? (
            <EyeOff aria-hidden="true" size={17} />
          ) : (
            <Eye aria-hidden="true" size={17} />
          )}
        </button>
      </span>
      {error && (
        <p className="mt-1.5 text-[11px] text-[#C76E72]">{error}</p>
      )}
    </label>
  );
}
