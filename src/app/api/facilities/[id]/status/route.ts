import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ACCESS_TOKEN_COOKIE } from "@/lib/api/auth-cookie-names";
import { backendErrorResponse } from "@/lib/api/backend-response";
import { BackendApiError, backendRequest } from "@/lib/api/backend-client";
import { validDepartmentRequestOrigin } from "@/lib/api/department-request";
import type { Facility } from "@/lib/api/facilities-api";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!validDepartmentRequestOrigin(request)) {
    return NextResponse.json(
      {
        success: false,
        message: "Nguồn yêu cầu không hợp lệ.",
        data: null,
        errors: [],
      },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  try {
    if (!UUID_PATTERN.test(id)) {
      throw new BackendApiError(400, "Mã cơ sở y tế không đúng định dạng.");
    }

    let value: unknown;
    try {
      value = await request.json();
    } catch {
      throw new BackendApiError(400, "Nội dung yêu cầu không đúng định dạng.");
    }

    if (
      typeof value !== "object" ||
      value === null ||
      Array.isArray(value) ||
      !("status" in value) ||
      value.status !== "INACTIVE" ||
      Object.keys(value).length !== 1
    ) {
      throw new BackendApiError(
        400,
        "Yêu cầu ngừng hoạt động cơ sở y tế không hợp lệ.",
      );
    }

    const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
    const response = await backendRequest<Facility>(
      `/api/v1/facilities/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: { status: "INACTIVE" },
        accessToken,
        expectedStatus: 200,
      },
    );
    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
