import { BackendApiError } from "@/lib/api/backend-client";
import type { DepartmentRequest } from "@/lib/api/departments-api";

export function validDepartmentRequestOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export async function readDepartmentRequest(
  request: Request,
): Promise<DepartmentRequest> {
  let value: unknown;
  try {
    value = await request.json();
  } catch {
    throw new BackendApiError(400, "Nội dung yêu cầu không đúng định dạng.");
  }

  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new BackendApiError(400, "Nội dung yêu cầu không đúng định dạng.");
  }

  const body = value as Record<string, unknown>;
  if (
    typeof body.facilityId !== "string" ||
    typeof body.name !== "string" ||
    (body.description !== undefined &&
      body.description !== null &&
      typeof body.description !== "string")
  ) {
    throw new BackendApiError(400, "Thông tin khoa/phòng không hợp lệ.");
  }

  return {
    facilityId: body.facilityId,
    name: body.name,
    description:
      typeof body.description === "string" ? body.description : "",
  };
}
