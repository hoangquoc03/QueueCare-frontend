import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getCurrentAccount,
  loginWithBackend,
  logoutWithBackend,
  refreshWithBackend,
  registerWithBackend,
  type BackendTokenResponse,
} from "@/lib/api/auth-backend";
import { BackendApiError } from "@/lib/api/backend-client";
import { ACCESS_TOKEN_COOKIE } from "@/lib/api/auth-cookie-names";
import type { Account } from "@/lib/auth/auth-types";

const REFRESH_COOKIE = "queuecare_refresh";
const PERSIST_COOKIE = "queuecare_remember";
const REFRESH_COOKIE_SECONDS = 7 * 24 * 60 * 60;
const AUTH_COOKIE_PATH = "/api";
const LEGACY_AUTH_COOKIE_PATH = "/api/auth";
const refreshRequests = new Map<string, Promise<BackendTokenResponse>>();

function isTokenResponse(value: unknown): value is BackendTokenResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "accessToken" in value &&
    typeof value.accessToken === "string" &&
    value.accessToken.length > 0 &&
    "refreshToken" in value &&
    typeof value.refreshToken === "string" &&
    value.refreshToken.length > 0 &&
    "tokenType" in value &&
    value.tokenType === "Bearer" &&
    "expiresInSeconds" in value &&
    typeof value.expiresInSeconds === "number" &&
    Number.isFinite(value.expiresInSeconds) &&
    value.expiresInSeconds > 0
  );
}

function isSupportedAccount(value: unknown): value is Account {
  if (
    typeof value !== "object" ||
    value === null ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    !("email" in value) ||
    typeof value.email !== "string" ||
    !("fullName" in value) ||
    typeof value.fullName !== "string" ||
    !("status" in value) ||
    value.status !== "ACTIVE" ||
    !("roles" in value) ||
    !Array.isArray(value.roles) ||
    !value.roles.every(
      (role) => role === "ROLE_USER" || role === "ROLE_ADMIN",
    )
  ) {
    return false;
  }

  const hasUserRole = value.roles.includes("ROLE_USER");
  const hasAdminRole =
    value.roles.includes("ROLE_ADMIN") &&
    "adminScope" in value &&
    (value.adminScope === "SYSTEM" ||
      value.adminScope === "ORGANIZATION" ||
      value.adminScope === "FACILITY");

  return hasUserRole || hasAdminRole;
}

function cookieOptions(maxAge?: number, path = AUTH_COOKIE_PATH) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path,
    ...(maxAge === undefined ? {} : { maxAge }),
  };
}

function expireLegacyCookies(cookieStore: Awaited<ReturnType<typeof cookies>>) {
  for (const name of [
    ACCESS_TOKEN_COOKIE,
    REFRESH_COOKIE,
    PERSIST_COOKIE,
  ]) {
    cookieStore.set(name, "", cookieOptions(0, LEGACY_AUTH_COOKIE_PATH));
  }
}

async function setTokenCookies(
  tokenResponse: BackendTokenResponse,
  rememberMe: boolean,
) {
  const cookieStore = await cookies();
  expireLegacyCookies(cookieStore);
  cookieStore.set(
    ACCESS_TOKEN_COOKIE,
    tokenResponse.accessToken,
    cookieOptions(
      rememberMe ? Math.floor(tokenResponse.expiresInSeconds) : undefined,
    ),
  );
  cookieStore.set(
    REFRESH_COOKIE,
    tokenResponse.refreshToken,
    cookieOptions(rememberMe ? REFRESH_COOKIE_SECONDS : undefined),
  );
  cookieStore.set(
    PERSIST_COOKIE,
    rememberMe ? "1" : "0",
    cookieOptions(rememberMe ? REFRESH_COOKIE_SECONDS : undefined),
  );
}

async function clearTokenCookies() {
  const cookieStore = await cookies();
  for (const name of [
    ACCESS_TOKEN_COOKIE,
    REFRESH_COOKIE,
    PERSIST_COOKIE,
  ]) {
    cookieStore.set(name, "", cookieOptions(0));
  }
  expireLegacyCookies(cookieStore);
}

function errorResponse(error: unknown) {
  const status = error instanceof BackendApiError ? error.status : 500;
  const message =
    error instanceof BackendApiError
      ? error.message
      : "Đã xảy ra lỗi khi kết nối dịch vụ xác thực.";
  const errors = error instanceof BackendApiError ? error.fieldErrors : [];
  return NextResponse.json(
    { success: false, message, data: null, errors },
    { status },
  );
}

function validRequestOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

async function readJson(request: Request) {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      throw new BackendApiError(400, "Nội dung yêu cầu không đúng định dạng.");
    }
    return body as Record<string, unknown>;
  } catch (error) {
    if (error instanceof BackendApiError) {
      throw error;
    }
    throw new BackendApiError(400, "Nội dung yêu cầu không đúng định dạng.");
  }
}

async function refreshSession(refreshToken: string) {
  let pending = refreshRequests.get(refreshToken);
  if (!pending) {
    pending = refreshWithBackend(refreshToken)
      .then((response) => {
        if (!isTokenResponse(response.data)) {
          throw new BackendApiError(
            502,
            "Backend trả về token không hợp lệ; vui lòng đăng nhập lại.",
          );
        }
        return response.data;
      })
      .finally(() => refreshRequests.delete(refreshToken));
    refreshRequests.set(refreshToken, pending);
  }

  const tokenResponse = await pending;
  const cookieStore = await cookies();
  const rememberMe = cookieStore.get(PERSIST_COOKIE)?.value === "1";
  await setTokenCookies(tokenResponse, rememberMe);
  return tokenResponse;
}

async function currentAccountWithRefresh() {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
  let refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
  const rememberMe = cookieStore.get(PERSIST_COOKIE)?.value === "1";

  if (!accessToken && !refreshToken) {
    throw new BackendApiError(401, "Vui lòng đăng nhập để tiếp tục.");
  }

  if (!accessToken && refreshToken) {
    const tokenResponse = await refreshSession(refreshToken);
    accessToken = tokenResponse.accessToken;
    refreshToken = tokenResponse.refreshToken;
  }

  if (!accessToken || !refreshToken) {
    throw new BackendApiError(401, "Phiên đăng nhập đã hết hạn.");
  }

  try {
    const response = await getCurrentAccount(accessToken);
    if (!isSupportedAccount(response.data)) {
      throw new BackendApiError(
        403,
        "Tài khoản không có vai trò hoặc phạm vi quản trị được hỗ trợ.",
      );
    }
    return { response, accessToken, refreshToken, rememberMe };
  } catch (error) {
    if (
      !(error instanceof BackendApiError) ||
      error.status !== 401 ||
      !refreshToken
    ) {
      throw error;
    }

    const tokenResponse = await refreshSession(refreshToken);
    accessToken = tokenResponse.accessToken;
    refreshToken = tokenResponse.refreshToken;
    const response = await getCurrentAccount(tokenResponse.accessToken);
    if (!isSupportedAccount(response.data)) {
      throw new BackendApiError(
        403,
        "Tài khoản không có vai trò hoặc phạm vi quản trị được hỗ trợ.",
      );
    }
    return { response, accessToken, refreshToken, rememberMe };
  }
}

async function migrateSessionCookies(
  accessToken: string,
  refreshToken: string,
  rememberMe: boolean,
) {
  const cookieStore = await cookies();
  expireLegacyCookies(cookieStore);
  cookieStore.set(ACCESS_TOKEN_COOKIE, accessToken, cookieOptions());
  cookieStore.set(
    REFRESH_COOKIE,
    refreshToken,
    cookieOptions(rememberMe ? REFRESH_COOKIE_SECONDS : undefined),
  );
  cookieStore.set(
    PERSIST_COOKIE,
    rememberMe ? "1" : "0",
    cookieOptions(rememberMe ? REFRESH_COOKIE_SECONDS : undefined),
  );
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ action: string }> },
) {
  const { action } = await context.params;
  if (action !== "me") {
    return NextResponse.json(
      { success: false, message: "Không tìm thấy API xác thực.", data: null },
      { status: 404 },
    );
  }

  try {
    const session = await currentAccountWithRefresh();
    await migrateSessionCookies(
      session.accessToken,
      session.refreshToken,
      session.rememberMe,
    );
    return NextResponse.json(session.response);
  } catch (error) {
    if (
      error instanceof BackendApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      await clearTokenCookies();
    }
    return errorResponse(error);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ action: string }> },
) {
  if (!validRequestOrigin(request)) {
    return NextResponse.json(
      { success: false, message: "Nguồn yêu cầu không hợp lệ.", data: null },
      { status: 403 },
    );
  }

  const { action } = await context.params;
  try {
    if (action === "register") {
      const body = await readJson(request);
      const response = await registerWithBackend({
        email: typeof body.email === "string" ? body.email : "",
        password: typeof body.password === "string" ? body.password : "",
        fullName: typeof body.fullName === "string" ? body.fullName : "",
        phone: typeof body.phone === "string" ? body.phone : "",
      });
      return NextResponse.json(response, { status: 201 });
    }

    if (action === "login") {
      const body = await readJson(request);
      const response = await loginWithBackend({
        email: typeof body.email === "string" ? body.email : "",
        password: typeof body.password === "string" ? body.password : "",
      });
      if (!isTokenResponse(response.data)) {
        throw new BackendApiError(
          502,
          "Backend không trả về bộ token hợp lệ.",
        );
      }

      const account = await getCurrentAccount(response.data.accessToken);
      if (!isSupportedAccount(account.data)) {
        throw new BackendApiError(
          403,
          "Tài khoản không có vai trò hoặc phạm vi quản trị được hỗ trợ.",
        );
      }

      await setTokenCookies(response.data, body.rememberMe === true);
      return NextResponse.json({
        success: true,
        message: response.message,
        data: account.data,
        timestamp: account.timestamp,
      });
    }

    if (action === "refresh") {
      const cookieStore = await cookies();
      const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
      if (!refreshToken) {
        throw new BackendApiError(401, "Phiên đăng nhập đã hết hạn.");
      }
      const tokenResponse = await refreshSession(refreshToken);
      const account = await getCurrentAccount(tokenResponse.accessToken);
      if (!isSupportedAccount(account.data)) {
        throw new BackendApiError(
          403,
          "Tài khoản không có vai trò hoặc phạm vi quản trị được hỗ trợ.",
        );
      }
      return NextResponse.json(account);
    }

    if (action === "logout") {
      const cookieStore = await cookies();
      const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
      const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
      if (!accessToken || !refreshToken) {
        throw new BackendApiError(
          401,
          "Không thể xác nhận phiên đăng nhập với Backend.",
        );
      }

      try {
        const response = await logoutWithBackend(accessToken, refreshToken);
        await clearTokenCookies();
        return NextResponse.json(response);
      } catch (error) {
        if (
          !(error instanceof BackendApiError) ||
          error.status !== 401
        ) {
          throw error;
        }

        const rotatedTokens = await refreshSession(refreshToken);
        const response = await logoutWithBackend(
          rotatedTokens.accessToken,
          rotatedTokens.refreshToken,
        );
        await clearTokenCookies();
        return NextResponse.json(response);
      }
    }

    return NextResponse.json(
      { success: false, message: "Không tìm thấy API xác thực.", data: null },
      { status: 404 },
    );
  } catch (error) {
    if (action === "logout") {
      await clearTokenCookies();
    } else if (
      action === "refresh" &&
      error instanceof BackendApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      await clearTokenCookies();
    }
    return errorResponse(error);
  }
}
