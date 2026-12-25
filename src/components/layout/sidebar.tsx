"use client";

import Link from "next/link";
import {
  Activity,
  Banknote,
  Building2,
  CalendarDays,
  CalendarPlus,
  ChartNoAxesCombined,
  ClipboardList,
  HeartPulse,
  Hospital,
  LayoutDashboard,
  Settings,
  Stethoscope,
  Users,
  UsersRound,
  UserCog,
  type LucideIcon,
} from "lucide-react";

type SidebarProps = {
  pathname: string;
  collapsed: boolean;
  mobileOpen: boolean;
  onNavigate: () => void;
  adminScope: "SYSTEM" | "ORGANIZATION" | "FACILITY" | null;
};

type NavigationItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const dashboardItem: NavigationItem = {
  href: "/dashboard",
  label: "Dashboard",
  icon: LayoutDashboard,
};

const navigationGroups: { label: string; items: NavigationItem[] }[] = [
  {
    label: "Quản trị hệ thống",
    items: [
      { href: "/organizations", label: "Tổ chức", icon: Building2 },
      { href: "/facilities", label: "Cơ sở y tế", icon: Hospital },
      { href: "/departments", label: "Khoa / Phòng ban", icon: ClipboardList },
      { href: "/users", label: "Người dùng", icon: UserCog },
    ],
  },
  {
    label: "Chăm sóc y tế",
    items: [
      { href: "/patients", label: "Bệnh nhân", icon: UsersRound },
      { href: "/services", label: "Danh mục dịch vụ", icon: Activity },
      { href: "/doctors", label: "Bác sĩ & Nhân viên", icon: Stethoscope },
      { href: "/schedules", label: "Lịch khám", icon: CalendarDays },
      { href: "/appointments", label: "Lịch hẹn", icon: CalendarPlus },
      { href: "/queues", label: "Tiếp nhận & Hàng đợi", icon: Users },
    ],
  },
  {
    label: "Vận hành",
    items: [
      { href: "/payments", label: "Thanh toán", icon: Banknote },
      { href: "/reports", label: "Báo cáo", icon: ChartNoAxesCombined },
      { href: "/settings", label: "Cài đặt", icon: Settings },
    ],
  },
];

function NavigationLink({
  item,
  pathname,
  collapsed,
  onNavigate,
}: {
  item: NavigationItem;
  pathname: string;
  collapsed: boolean;
  onNavigate: () => void;
}) {
  const Icon = item.icon;
  const active =
    pathname === item.href ||
    (item.href !== "/" && pathname.startsWith(`${item.href}/`));

  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={`group flex h-10 items-center rounded-xl text-sm font-medium transition-colors ${
        collapsed ? "justify-center px-0" : "gap-3 px-3"
      } ${
        active
          ? "bg-primary text-white shadow-[0_7px_16px_rgba(100,120,232,0.2)]"
          : "text-secondary hover:bg-[#eef0f7] hover:text-foreground"
      }`}
    >
      <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
}

export function Sidebar({
  pathname,
  collapsed,
  mobileOpen,
  onNavigate,
  adminScope,
}: SidebarProps) {
  const scopeLabel =
    adminScope === "SYSTEM"
      ? "Phạm vi: Hệ thống"
      : adminScope === "ORGANIZATION"
        ? "Phạm vi: Tổ chức"
        : "Phạm vi: Cơ sở";

  return (
    <aside
      aria-label="Điều hướng chính"
      className={`fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col border-r border-[#e9ebf2] bg-white px-4 py-5 shadow-[8px_0_24px_rgba(37,42,58,0.04)] transition-all duration-200 md:static md:z-auto md:h-screen md:shrink-0 md:translate-x-0 md:shadow-none ${
        collapsed ? "md:w-[84px]" : "md:w-[272px]"
      } ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
    >
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className={`mb-7 flex h-11 items-center ${
          collapsed ? "justify-center" : "gap-3 px-2"
        }`}
        aria-label="QUEUECARE, về Dashboard"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eef0ff] text-primary">
          <HeartPulse aria-hidden="true" size={22} strokeWidth={2.2} />
        </span>
        {!collapsed && (
          <span className="text-[17px] font-bold tracking-[0.08em] text-foreground">
            QUEUE<span className="text-primary">CARE</span>
          </span>
        )}
      </Link>

      <nav className="flex-1 space-y-5 overflow-y-auto pb-4">
        <NavigationLink
          item={dashboardItem}
          pathname={pathname}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
        {navigationGroups.map((group) => (
          <section key={group.label} className="space-y-1.5">
            {!collapsed && (
              <h2 className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a3a9b6]">
                {group.label}
              </h2>
            )}
            {group.items.map((item) => (
              <NavigationLink
                key={item.href}
                item={item}
                pathname={pathname}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ))}
          </section>
        ))}
      </nav>

      {!collapsed && (
        <div className="rounded-xl bg-[#f7f8fc] px-3 py-3 text-xs leading-5 text-secondary">
          <p className="font-medium text-foreground">QUEUECARE Admin</p>
          <p>{scopeLabel}</p>
        </div>
      )}
    </aside>
  );
}
