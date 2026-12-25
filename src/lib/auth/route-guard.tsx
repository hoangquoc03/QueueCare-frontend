"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { canAccessRole, getAuthenticatedLandingPath } from "@/lib/auth/authz";

export function RouteGuard({
  requiredRole,
  children,
}: {
  requiredRole: "ROLE_USER" | "ROLE_ADMIN";
  children: ReactNode;
}) {
  const { account, status } = useAuth();
  const router = useRouter();
  const authorized = account ? canAccessRole(account, requiredRole) : false;

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    } else if (status === "authenticated" && account && !authorized) {
      router.replace(getAuthenticatedLandingPath(account) ?? "/login");
    }
  }, [account, authorized, router, status]);

  if (status === "loading" || !authorized) {
    return (
      <main
        aria-live="polite"
        className="flex min-h-screen items-center justify-center bg-[var(--patient-background)] text-sm text-[var(--patient-secondary-text)]"
      >
        Đang xác minh phiên đăng nhập...
      </main>
    );
  }

  return children;
}
