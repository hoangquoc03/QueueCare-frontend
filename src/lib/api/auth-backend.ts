import { backendRequest } from "@/lib/api/backend-client";
import type { Account, ApiEnvelope } from "@/lib/auth/auth-types";

export type BackendTokenResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  expiresInSeconds: number;
};

export function registerWithBackend(payload: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
}) {
  return backendRequest<Account>("/api/v1/auth/register", {
    method: "POST",
    body: payload,
  });
}

export function loginWithBackend(payload: {
  email: string;
  password: string;
}) {
  return backendRequest<BackendTokenResponse>("/api/v1/auth/login", {
    method: "POST",
    body: payload,
  });
}

export function refreshWithBackend(refreshToken: string) {
  return backendRequest<BackendTokenResponse>("/api/v1/auth/refresh", {
    method: "POST",
    body: { refreshToken },
  });
}

export function getCurrentAccount(accessToken: string) {
  return backendRequest<Account>("/api/v1/auth/me", {
    method: "GET",
    accessToken,
  });
}

export function logoutWithBackend(
  accessToken: string,
  refreshToken: string,
): Promise<ApiEnvelope<null>> {
  return backendRequest<null>("/api/v1/auth/logout", {
    method: "POST",
    accessToken,
    body: { refreshToken },
  });
}
