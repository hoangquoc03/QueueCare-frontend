import type { Account } from "@/lib/auth/auth-types";

export function getAuthenticatedLandingPath(account: Account) {
  if (
    account.roles.includes("ROLE_ADMIN") &&
    (account.adminScope === "SYSTEM" ||
      account.adminScope === "ORGANIZATION" ||
      account.adminScope === "FACILITY")
  ) {
    return "/dashboard";
  }
  if (account.roles.includes("ROLE_USER")) {
    return "/patient-portal/hospitals";
  }
  return null;
}

export function canAccessRole(
  account: Account,
  requiredRole: "ROLE_USER" | "ROLE_ADMIN",
) {
  if (account.status !== "ACTIVE") {
    return false;
  }
  if (requiredRole === "ROLE_USER") {
    return account.roles.includes("ROLE_USER");
  }
  return (
    account.roles.includes("ROLE_ADMIN") &&
    (account.adminScope === "SYSTEM" ||
      account.adminScope === "ORGANIZATION" ||
      account.adminScope === "FACILITY")
  );
}
