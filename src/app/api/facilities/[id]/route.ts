import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { backendErrorResponse } from "@/lib/api/backend-response";
import { ACCESS_TOKEN_COOKIE } from "@/lib/api/auth-cookie-names";
import { BackendApiError, backendRequest } from "@/lib/api/backend-client";
import { validDepartmentRequestOrigin } from "@/lib/api/department-request";
import { readFacilityRequest } from "@/lib/api/facility-request";
import type { Facility } from "@/lib/api/facilities-api";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  try {
    if (!UUID_PATTERN.test(id)) {
      throw new BackendApiError(400, "Mã cơ sở y tế không đúng định dạng.");
    }

    const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
    const response = await backendRequest<Facility>(
      `/api/v1/facilities/${encodeURIComponent(id)}`,
      { method: "GET", accessToken },
    );
    return NextResponse.json(response);
  } catch (error) {
    return backendErrorResponse(error);
  }
}

export async function PUT(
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

    const body = await readFacilityRequest(request);
    const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
    const response = await backendRequest<Facility>(
      `/api/v1/facilities/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body,
        accessToken,
        expectedStatus: 200,
      },
    );
    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
