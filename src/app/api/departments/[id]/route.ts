import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ACCESS_TOKEN_COOKIE } from "@/lib/api/auth-cookie-names";
import { backendErrorResponse } from "@/lib/api/backend-response";
import { BackendApiError, backendRequest } from "@/lib/api/backend-client";
import type { Department } from "@/lib/api/departments-api";
import {
  readDepartmentRequest,
  validDepartmentRequestOrigin,
} from "@/lib/api/department-request";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;

  try {
    const response = await backendRequest<Department>(
      `/api/v1/departments/${encodeURIComponent(id)}`,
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
  const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
  try {
    const body = await readDepartmentRequest(request);
    const path = `/api/v1/departments/${encodeURIComponent(id)}`;
    const currentDepartment = await backendRequest<Department>(path, {
      method: "GET",
      accessToken,
    });

    if (body.facilityId !== currentDepartment.data.facilityId) {
      throw new BackendApiError(
        400,
        "Không thể thay đổi cơ sở trực thuộc của khoa/phòng.",
      );
    }

    const response = await backendRequest<Department>(path, {
      method: "PUT",
      body,
      accessToken,
    });
    return NextResponse.json(response);
  } catch (error) {
    return backendErrorResponse(error);
  }
}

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
  const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
  try {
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
      throw new BackendApiError(400, "Yêu cầu vô hiệu hóa không hợp lệ.");
    }

    const response = await backendRequest<Department>(
      `/api/v1/departments/${encodeURIComponent(id)}/status`,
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
