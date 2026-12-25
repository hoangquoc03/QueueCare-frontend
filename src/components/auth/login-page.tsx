"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  HeartPulse,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import { ApiClientError } from "@/lib/api/api-client";
import { useAuth } from "@/hooks/use-auth";
import { getAuthenticatedLandingPath } from "@/lib/auth/authz";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn, signOut, notice } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setIsSubmitting(true);

    try {
      const account = await signIn({
        email: email.trim(),
        password,
        rememberMe,
      });
      const destination = getAuthenticatedLandingPath(account);
      if (!destination) {
        await signOut();
        setStatus("Tài khoản không có vai trò được hỗ trợ. Vui lòng liên hệ quản trị viên.");
        return;
      }
      router.replace(destination);
    } catch (error) {
      setStatus(
        error instanceof ApiClientError
          ? error.message
          : "Không thể đăng nhập. Vui lòng thử lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const logoutFailed = searchParams.get("logout") === "failed";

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
        <aside className="hidden min-h-[620px] flex-col justify-between border-r border-[var(--patient-border)] bg-[linear-gradient(145deg,var(--patient-soft-blue)_0%,var(--patient-mint)_100%)] p-8 lg:flex">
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
              Hệ thống chăm sóc sức khỏe
            </div>
            <p className="mt-2 text-[11px] leading-5 text-[#617780]">
              Một tài khoản an toàn cho trải nghiệm bệnh nhân và quản trị hệ thống.
            </p>
          </div>
        </aside>

        <div className="p-5 sm:p-8 lg:px-12 lg:py-10">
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

          <div className="mt-8 max-w-[460px] lg:mt-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--patient-primary)]">
              TÀI KHOẢN QUEUECARE
            </p>
            <h1 className="mt-2 text-[26px] font-semibold leading-tight text-[var(--patient-deep-teal)] sm:text-[32px]">
              Chào mừng bạn đến với QUEUECARE
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#617780]">
              Đăng nhập để truy cập hệ thống.
            </p>

            <form onSubmit={handleSubmit} className="mt-7">
              <label htmlFor="login-email" className="block">
                <span className="mb-2 block text-xs font-semibold text-[#405B65]">
                  Địa chỉ email
                </span>
                <span className="patient-soft-inset flex h-12 items-center gap-2.5 rounded-[14px] px-3.5 transition focus-within:ring-2 focus-within:ring-[var(--patient-primary)]/15">
                  <Mail aria-hidden="true" size={18} className="shrink-0 text-[var(--patient-primary)]" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Nhập địa chỉ email"
                    className="min-w-0 flex-1 bg-transparent text-sm text-[#617780] outline-none placeholder:text-[#82949A]"
                  />
                </span>
              </label>

              <label htmlFor="login-password" className="mt-4 block">
                <span className="mb-2 block text-xs font-semibold text-[#405B65]">
                  Mật khẩu
                </span>
                <span className="patient-soft-inset flex h-12 items-center gap-2.5 rounded-[14px] px-3.5 transition focus-within:ring-2 focus-within:ring-[var(--patient-primary)]/15">
                  <LockKeyhole aria-hidden="true" size={18} className="shrink-0 text-[var(--patient-primary)]" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Nhập mật khẩu"
                    className="min-w-0 flex-1 bg-transparent text-sm text-[#617780] outline-none placeholder:text-[#82949A]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="flex size-8 shrink-0 items-center justify-center rounded-full text-[var(--patient-secondary-text)] transition hover:bg-white hover:text-[var(--patient-deep-teal)]"
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" size={17} />
                    ) : (
                      <Eye aria-hidden="true" size={17} />
                    )}
                  </button>
                </span>
              </label>

              <div className="mt-4 flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs text-[#617780]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="size-4 accent-[#397B8C]"
                  />
                  Ghi nhớ đăng nhập
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setStatus(
                      "Chức năng quên mật khẩu chưa được kết nối trong giai đoạn UI.",
                    )
                  }
                  className="text-xs font-semibold text-[var(--patient-primary)] hover:text-[var(--patient-primary-hover)]"
                >
                  Quên mật khẩu?
                </button>
              </div>

              {(status || notice || logoutFailed) && (
                <p
                  role="status"
                  aria-live="polite"
                  className="mt-4 rounded-[14px] border border-[var(--patient-border)] bg-[var(--patient-soft-blue)]/45 px-3.5 py-3 text-xs leading-5 text-[#617780]"
                >
                  {status ??
                    notice ??
                    "Backend chưa xác nhận thu hồi phiên. Vui lòng liên hệ quản trị viên nếu phiên vẫn còn hiệu lực."}
                </p>
              )}

              <button
                type="submit"
                disabled={!email.trim() || !password || isSubmitting}
                className="mt-5 h-12 w-full rounded-full bg-[#397B8C] text-sm font-semibold text-white shadow-[4px_4px_10px_rgba(57,123,140,0.16)] transition hover:bg-[#2F6878] disabled:cursor-not-allowed disabled:bg-[#D2DADC] disabled:text-[#7F8F94] disabled:shadow-none"
              >
                {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
              </button>

              <p className="mt-5 text-center text-xs text-[#617780]">
                Chưa có tài khoản bệnh nhân?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[var(--patient-primary)] hover:text-[var(--patient-primary-hover)]"
                >
                  Đăng ký
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
