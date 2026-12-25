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

type ApiRequestInit = RequestInit & {
  expectedStatus?: number;
};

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
  init: ApiRequestInit = {},
): Promise<ApiEnvelope<T>> {
  const { expectedStatus, ...requestInit } = init;
  const headers = new Headers(requestInit.headers);
  headers.set("Accept", "application/json");
  if (requestInit.body) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(path, {
      ...requestInit,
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

  if (
    response.ok &&
    expectedStatus !== undefined &&
    response.status !== expectedStatus
  ) {
    throw new ApiClientError(
      `Dịch vụ QUEUECARE trả về HTTP ${response.status}, trong khi yêu cầu HTTP ${expectedStatus}.`,
      502,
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
