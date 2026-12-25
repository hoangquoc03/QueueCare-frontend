import { apiRequest } from "@/lib/api/api-client";
import type { Account, ApiEnvelope } from "@/lib/auth/auth-types";

let currentAccountRequest: Promise<ApiEnvelope<Account>> | null = null;

export function registerPatient(payload: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
}) {
  return apiRequest<Account>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function authenticateAccount(request: {
  email: string;
  password: string;
  rememberMe: boolean;
}) {
  return apiRequest<Account>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export function getCurrentAccount() {
  if (!currentAccountRequest) {
    currentAccountRequest = apiRequest<Account>("/api/auth/me").finally(() => {
      currentAccountRequest = null;
    });
  }
  return currentAccountRequest;
}

export function revokeSession() {
  return apiRequest<null>("/api/auth/logout", {
    method: "POST",
    body: JSON.stringify({}),
  });
}
