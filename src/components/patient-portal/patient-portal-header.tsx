"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ChevronDown,
  CircleHelp,
  HeartPulse,
  Home,
  LogOut,
  Menu,
  Search,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";
import { usePatientPortalSearch } from "@/components/patient-portal/patient-portal-search-context";
import { useAuth } from "@/hooks/use-auth";

const navigationItems = [
  {
    label: "Trang chủ",
    href: "/patient-portal#home",
    activePath: "/patient-portal",
    icon: Home,
  },
  {
    label: "Chuyên khoa",
    href: "/patient-portal#specialties",
    activePath: "",
    icon: Stethoscope,
  },
  {
    label: "Bệnh viện",
    href: "/patient-portal/hospitals",
    activePath: "/patient-portal/hospitals",
    icon: Building2,
  },
  {
    label: "Bác sĩ",
    href: "/patient-portal#doctors",
    activePath: "",
    icon: UserRound,
  },
  {
    label: "Hướng dẫn",
    href: "/patient-portal#booking-guide",
    activePath: "",
    icon: CircleHelp,
  },
];

export function PatientPortalHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { searchQuery, setSearchQuery } = usePatientPortalSearch();
  const { account, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const displayName = account?.fullName ?? "Bệnh nhân";
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(-2)
      .map((part) => part[0]?.toLocaleUpperCase("vi-VN"))
      .join("") || "BN";

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const targetId =
      pathname === "/patient-portal/hospitals" ? "hospital-list" : "specialties";
    document.getElementById(targetId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function closeMenus() {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  }

  async function handleLogout() {
    setLogoutPending(true);
    closeMenus();
    const confirmed = await signOut();
    router.replace(confirmed ? "/login" : "/login?logout=failed");
    setLogoutPending(false);
  }

  return (
    <header className="relative z-30 px-4 pt-4 sm:px-7 sm:pt-6 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/patient-portal"
          onClick={closeMenus}
          aria-label="QUEUECARE, về trang chủ"
          className="flex min-w-0 items-center gap-2.5"
        >
          <span className="patient-soft-raised-sm flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-[var(--patient-mint)] text-[var(--patient-deep-teal)]">
            <HeartPulse aria-hidden="true" size={21} strokeWidth={2} />
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-bold tracking-[0.1em] text-[var(--patient-deep-teal)] sm:text-base">
              QUEUECARE
            </span>
            <span className="hidden text-[10px] tracking-wide text-[var(--patient-secondary-text)] sm:block">
              CHĂM SÓC SỨC KHỎE CỦA BẠN
            </span>
          </span>
        </Link>

        <nav
          aria-label="Điều hướng bệnh nhân"
          className="hidden items-center gap-1 xl:flex"
        >
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.activePath === pathname;
            return (
            <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
              aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium transition-colors ${
                isActive
                    ? "bg-[var(--patient-mint)] text-[var(--patient-deep-teal)] shadow-[inset_2px_2px_5px_rgba(164,183,187,0.22),inset_-2px_-2px_5px_rgba(255,255,255,0.92)]"
                    : "text-[var(--patient-secondary-text)] hover:bg-[var(--patient-soft-blue)] hover:text-[var(--patient-deep-teal)]"
                }`}
              >
                <Icon aria-hidden="true" size={15} strokeWidth={1.8} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="patient-soft-inset order-3 flex h-10 w-full items-center gap-2 rounded-full px-3 transition focus-within:ring-2 focus-within:ring-[var(--patient-primary)]/20 sm:h-11 sm:px-4 xl:order-none xl:ml-auto xl:w-[230px] 2xl:w-[270px]"
        >
          <Search
            aria-hidden="true"
            size={17}
            className="shrink-0 text-[var(--patient-primary)]"
          />
          <input
            type="search"
            aria-label="Tìm bệnh viện, bác sĩ hoặc chuyên khoa"
            placeholder="Tìm bệnh viện, bác sĩ..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-xs text-[#617780] outline-none placeholder:text-[#82949A] focus:ring-0 sm:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Xóa tìm kiếm"
              onClick={() => setSearchQuery("")}
              className="flex size-6 shrink-0 items-center justify-center rounded-full text-[var(--patient-secondary-text)] transition-colors hover:bg-white/70 hover:text-[var(--patient-deep-teal)]"
            >
              <X aria-hidden="true" size={14} />
            </button>
          )}
        </form>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => {
              setMobileMenuOpen((open) => !open);
              setAccountMenuOpen(false);
            }}
            className="patient-soft-raised-sm flex size-10 items-center justify-center rounded-full text-[var(--patient-primary)] transition active:scale-95 xl:hidden"
          >
            {mobileMenuOpen ? (
              <X aria-hidden="true" size={18} />
            ) : (
              <Menu aria-hidden="true" size={18} />
            )}
          </button>

          <div className="relative">
            <button
              type="button"
              aria-label="Tài khoản bệnh nhân"
              aria-haspopup="dialog"
              aria-expanded={accountMenuOpen}
              onClick={() => {
                setAccountMenuOpen((open) => !open);
                setMobileMenuOpen(false);
              }}
              className="patient-soft-raised-sm flex h-10 items-center gap-2 rounded-full py-1 pl-1 pr-2 transition active:scale-[0.98] sm:h-11 sm:gap-2.5 sm:pr-3"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-[var(--patient-mint)] text-[10px] font-semibold text-[var(--patient-deep-teal)]">
                {initials}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-[11px] font-semibold text-[var(--patient-deep-teal)]">
                  {displayName}
                </span>
                <span className="block text-[9px] text-[var(--patient-secondary-text)]">
                  {account?.email}
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                size={14}
                className="hidden text-[var(--patient-secondary-text)] sm:block"
              />
            </button>

            {accountMenuOpen && (
              <div
                role="dialog"
                aria-label="Tài khoản bệnh nhân"
                className="patient-soft-floating absolute right-0 top-[calc(100%+12px)] z-40 w-[min(290px,calc(100vw-32px))] rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-[var(--patient-mint)] text-xs font-semibold text-[var(--patient-deep-teal)]">
                    {initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--patient-deep-teal)]">
                      {displayName}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--patient-secondary-text)]">
                      {account?.email}
                    </p>
                  </div>
                </div>
                <p className="mt-3 border-t border-[var(--patient-border)] pt-3 text-xs leading-5 text-[var(--patient-secondary-text)]">
                  Bạn đang sử dụng tài khoản bệnh nhân QUEUECARE. Dữ liệu khám
                  phá hiện tại có thể bao gồm nội dung minh họa.
                </p>
                <button
                  type="button"
                  disabled={logoutPending}
                  onClick={handleLogout}
                  className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-full bg-[#397B8C] text-xs font-semibold text-white transition hover:bg-[#2F6878] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut aria-hidden="true" size={14} />
                  {logoutPending ? "Đang đăng xuất..." : "Đăng xuất"}
                </button>
                <Link
                  href="/patient-portal#booking-guide"
                  onClick={closeMenus}
                  className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-full bg-[var(--patient-soft-blue)] text-xs font-semibold text-[var(--patient-deep-teal)] transition hover:bg-[var(--patient-mint)]"
                >
                  Xem hướng dẫn đặt lịch
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Menu bệnh nhân"
          className="patient-soft-floating absolute left-4 right-4 top-[calc(100%-2px)] z-40 rounded-2xl p-2 xl:hidden"
        >
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[var(--patient-text)] transition-colors hover:bg-[var(--patient-soft-blue)] hover:text-[var(--patient-deep-teal)]"
              >
                <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
