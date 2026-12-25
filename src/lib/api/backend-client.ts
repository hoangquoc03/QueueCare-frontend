import type {
  ApiEnvelope,
  ApiErrorEnvelope,
  ApiFieldError,
} from "@/lib/auth/auth-types";

export class BackendApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fieldErrors: ApiFieldError[] = [],
  ) {
    super(message);
    this.name = "BackendApiError";
  }
}

function isErrorEnvelope(value: unknown): value is ApiErrorEnvelope {
  return (
    typeof value === "object" &&
    value !== null &&
    "success" in value &&
    value.success === false &&
    "message" in value &&
    typeof value.message === "string"
  );
}

export async function backendRequest<T>(
  path: string,
  options: {
    method: "GET" | "POST" | "PUT" | "PATCH";
    body?: unknown;
    accessToken?: string;
    expectedStatus?: number;
  },
): Promise<ApiEnvelope<T>> {
  const configuredBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!configuredBaseUrl) {
    throw new BackendApiError(
      500,
      "NEXT_PUBLIC_API_BASE_URL chưa được cấu hình.",
    );
  }

  const headers = new Headers({ Accept: "application/json" });
  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  if (options.accessToken) {
    headers.set("Authorization", `Bearer ${options.accessToken}`);
  }

  let response: Response;
  console.log("[Backend Request]", {
    url: `${configuredBaseUrl.replace(/\/+$/, "")}${path}`,
    method: options.method,
    body:
      path === "/api/v1/auth/login"
        ? {
            email:
              typeof (options.body as { email?: unknown })?.email === "string"
                ? (options.body as { email: string }).email
                : undefined,
            passwordPresent:
              typeof (options.body as { password?: unknown })?.password ===
                "string" &&
              (options.body as { password: string }).password.length > 0,
          }
        : undefined,
  });
  try {
    response = await fetch(`${configuredBaseUrl.replace(/\/+$/, "")}${path}`, {
      method: options.method,
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store",
    });
  } catch {
    throw new BackendApiError(
      502,
      "Không thể kết nối tới Backend QUEUECARE. Vui lòng thử lại sau.",
    );
  }

  if (
    response.ok &&
    options.expectedStatus !== undefined &&
    response.status !== options.expectedStatus
  ) {
    throw new BackendApiError(
      502,
      `Backend QUEUECARE trả về HTTP ${response.status}, trong khi yêu cầu HTTP ${options.expectedStatus}.`,
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new BackendApiError(
      response.status || 502,
      "Backend QUEUECARE trả về phản hồi không hợp lệ.",
    );
  }

  if (!response.ok) {
    if (isErrorEnvelope(payload)) {
      throw new BackendApiError(
        response.status,
        payload.message,
        Array.isArray(payload.errors) ? payload.errors : [],
      );
    }
    throw new BackendApiError(
      response.status,
      "Backend QUEUECARE không thể hoàn tất yêu cầu.",
    );
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("success" in payload) ||
    payload.success !== true ||
    !("message" in payload) ||
    typeof payload.message !== "string" ||
    !("data" in payload)
  ) {
    throw new BackendApiError(
      response.status,
      "Backend QUEUECARE trả về dữ liệu không đúng định dạng.",
    );
  }

  return payload as ApiEnvelope<T>;
}
