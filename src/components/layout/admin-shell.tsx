"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { RouteGuard } from "@/lib/auth/route-guard";
import { useAuth } from "@/hooks/use-auth";

type AdminShellProps = {
  children: ReactNode;
};

export function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { account } = useAuth();

  if (pathname === "/login" || pathname === "/register") {
    return children;
  }

  if (
    pathname === "/patient-portal" ||
    pathname.startsWith("/patient-portal/")
  ) {
    return <RouteGuard requiredRole="ROLE_USER">{children}</RouteGuard>;
  }

  return (
    <RouteGuard requiredRole="ROLE_ADMIN">
    <div className="flex min-h-screen bg-background">
      {mobileSidebarOpen && (
        <button
          type="button"
          aria-label="Đóng menu điều hướng"
          className="fixed inset-0 z-30 bg-[#252A3A]/35 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
      <Sidebar
        pathname={pathname}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onNavigate={() => setMobileSidebarOpen(false)}
        adminScope={account?.adminScope ?? null}
      />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Header
          pathname={pathname}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((collapsed) => !collapsed)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
    </RouteGuard>
  );
}
