"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  LogOut,
  UserRound,
} from "lucide-react";
import { routeLabels } from "@/lib/navigation";
import { useAuth } from "@/hooks/use-auth";

type HeaderProps = {
  pathname: string;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
};

function getBreadcrumbs(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs = [{ label: "Dashboard", href: "/dashboard" }];

  segments.forEach((segment, index) => {
    if (segment === "dashboard" && segments.length === 1) {
      return;
    }

    const label =
      routeLabels[segment] ??
      segment.replace(/-/g, " ").replace(/^\w/, (letter) => letter.toUpperCase());
    breadcrumbs.push({
      label,
      href: `/${segments.slice(0, index + 1).join("/")}`,
    });
  });

  return breadcrumbs;
}

export function Header({
  pathname,
  sidebarCollapsed,
  onToggleSidebar,
  onOpenMobileSidebar,
}: HeaderProps) {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const { account, signOut } = useAuth();
  const router = useRouter();
  const breadcrumbs = getBreadcrumbs(pathname);
  const displayName = account?.fullName ?? "Quản trị viên";
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(-2)
      .map((part) => part[0]?.toLocaleUpperCase("vi-VN"))
      .join("") || "QC";
  const scopeLabel =
    account?.adminScope === "SYSTEM"
      ? "SYSTEM"
      : account?.adminScope === "ORGANIZATION"
        ? "ORGANIZATION"
        : account?.adminScope === "FACILITY"
          ? "FACILITY"
          : "Chưa có phạm vi";

  async function handleLogout() {
    setLogoutPending(true);
    setAccountMenuOpen(false);
    const confirmed = await signOut();
    router.replace(confirmed ? "/login" : "/login?logout=failed");
    setLogoutPending(false);
  }

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center gap-3 border-b border-[#e9ebf2] bg-white/95 px-4 backdrop-blur sm:gap-4 sm:px-6 lg:px-8">
      <button
        type="button"
        aria-label="Mở menu điều hướng"
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-secondary transition-colors hover:bg-[#f3f5f9] hover:text-foreground md:hidden"
        onClick={onOpenMobileSidebar}
      >
        <Menu aria-hidden="true" size={20} />
      </button>
      <button
        type="button"
        aria-label={sidebarCollapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
        className="hidden size-10 shrink-0 items-center justify-center rounded-xl text-secondary transition-colors hover:bg-[#f3f5f9] hover:text-foreground md:inline-flex"
        onClick={onToggleSidebar}
      >
        {sidebarCollapsed ? (
          <PanelLeftOpen aria-hidden="true" size={19} />
        ) : (
          <PanelLeftClose aria-hidden="true" size={19} />
        )}
      </button>

      <nav aria-label="Breadcrumb" className="hidden min-w-0 sm:block">
        <ol className="flex items-center gap-2 whitespace-nowrap text-sm">
          {breadcrumbs.map((breadcrumb, index) => (
            <li
              key={breadcrumb.href}
              className="flex min-w-0 items-center gap-2"
            >
              {index > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  size={14}
                  className="shrink-0 text-[#b3b8c4]"
                />
              )}
              {index === breadcrumbs.length - 1 ? (
                <span
                  aria-current="page"
                  className="max-w-40 truncate font-medium text-foreground"
                >
                  {breadcrumb.label}
                </span>
              ) : (
                <Link
                  href={breadcrumb.href}
                  className="text-secondary transition-colors hover:text-primary"
                >
                  {breadcrumb.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <label className="relative ml-auto flex min-w-0 max-w-[280px] flex-1 items-center sm:ml-0">
        <Search
          aria-hidden="true"
          size={17}
          className="pointer-events-none absolute left-3 text-[#a3a9b6]"
        />
        <input
          type="search"
          aria-label="Tìm kiếm"
          placeholder="Tìm kiếm..."
          className="h-10 w-full rounded-xl border border-[#eaecf2] bg-[#f8f9fc] pl-9 pr-3 text-sm text-foreground outline-none transition focus:border-[#aeb9f5] focus:bg-white focus:ring-2 focus:ring-[#6478e8]/10"
        />
      </label>

      <div className="relative shrink-0">
        <button
          type="button"
          aria-label="Thông báo"
          aria-haspopup="dialog"
          aria-expanded={notificationsOpen}
          className="relative inline-flex size-10 items-center justify-center rounded-xl text-secondary transition-colors hover:bg-[#f3f5f9] hover:text-foreground"
          onClick={() => {
            setNotificationsOpen((open) => !open);
            setAccountMenuOpen(false);
          }}
        >
          <Bell aria-hidden="true" size={19} strokeWidth={1.8} />
          <span className="absolute right-[9px] top-[8px] size-2 rounded-full border-2 border-white bg-[#e76f75]" />
        </button>
        {notificationsOpen && (
          <div
            role="dialog"
            aria-label="Thông báo"
            className="absolute right-0 top-12 z-30 w-72 rounded-2xl border border-[#eaecf2] bg-white p-4 shadow-[0_12px_32px_rgba(37,42,58,0.12)]"
          >
            <h2 className="text-sm font-semibold text-foreground">
              Thông báo
            </h2>
            <p className="mt-2 text-sm leading-5 text-secondary">
              Bạn hiện không có thông báo mới.
            </p>
          </div>
        )}
      </div>

      <div className="relative shrink-0">
        <button
          type="button"
          aria-label="Tài khoản người dùng"
          aria-haspopup="menu"
          aria-expanded={accountMenuOpen}
          className="flex items-center gap-2 rounded-xl p-1.5 text-left transition-colors hover:bg-[#f3f5f9] sm:gap-3 sm:px-2"
          onClick={() => {
            setAccountMenuOpen((open) => !open);
            setNotificationsOpen(false);
          }}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e9edff] text-xs font-semibold text-primary">
            {initials}
          </span>
          <span className="hidden min-w-0 sm:block">
            <span className="block truncate text-sm font-semibold text-foreground">
              {displayName}
            </span>
            <span className="block truncate text-xs text-secondary">
              {scopeLabel}
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            size={15}
            className="hidden text-secondary sm:block"
          />
        </button>
        {accountMenuOpen && (
          <div
            role="menu"
            aria-label="Tài khoản"
            className="absolute right-0 top-12 z-30 w-60 rounded-2xl border border-[#eaecf2] bg-white p-2 shadow-[0_12px_32px_rgba(37,42,58,0.12)]"
          >
            <div className="border-b border-[#f0f1f5] px-3 py-2">
              <p className="text-sm font-semibold text-foreground">{displayName}</p>
              <p className="text-xs text-secondary">{account?.email}</p>
              <p className="mt-1 text-[11px] text-secondary">
                Quản trị viên · {scopeLabel}
              </p>
            </div>
            <Link
              href="/settings"
              role="menuitem"
              onClick={() => setAccountMenuOpen(false)}
              className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-secondary transition-colors hover:bg-[#f5f6fa] hover:text-foreground"
            >
              <UserRound aria-hidden="true" size={16} />
              Hồ sơ quản trị
            </Link>
            <Link
              href="/settings"
              role="menuitem"
              onClick={() => setAccountMenuOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-secondary transition-colors hover:bg-[#f5f6fa] hover:text-foreground"
            >
              <Settings aria-hidden="true" size={16} />
              Cài đặt tài khoản
            </Link>
            <button
              type="button"
              role="menuitem"
              disabled={logoutPending}
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-secondary transition-colors hover:bg-[#f5f6fa] hover:text-foreground disabled:opacity-60"
            >
              <LogOut aria-hidden="true" size={16} />
              {logoutPending ? "Đang đăng xuất..." : "Đăng xuất"}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
