import type {
  ApiEnvelope,
  ApiErrorEnvelope,
  ApiFieldError,
} from "@/lib/auth/auth-types";

export class ApiClientError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: ApiFieldError[] = [],
  ) {
    super(message);
    this.name = "ApiClientError";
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

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiEnvelope<T>> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      cache: "no-store",
      credentials: "same-origin",
      headers,
    });
  } catch {
    throw new ApiClientError(
      "Không thể kết nối đến dịch vụ QUEUECARE. Vui lòng kiểm tra kết nối mạng và thử lại.",
      0,
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiClientError(
      "Dịch vụ QUEUECARE trả về phản hồi không hợp lệ.",
      response.status,
    );
  }

  if (!response.ok) {
    if (isErrorEnvelope(payload)) {
      throw new ApiClientError(
        payload.message,
        response.status,
        Array.isArray(payload.errors) ? payload.errors : [],
      );
    }

    throw new ApiClientError(
      "Không thể hoàn tất yêu cầu. Vui lòng thử lại.",
      response.status,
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
    throw new ApiClientError(
      "Dịch vụ QUEUECARE trả về dữ liệu không đúng định dạng.",
      response.status,
    );
  }

  return payload as ApiEnvelope<T>;
}
