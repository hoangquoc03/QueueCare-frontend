import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { backendErrorResponse } from "@/lib/api/backend-response";
import { ACCESS_TOKEN_COOKIE } from "@/lib/api/auth-cookie-names";
import { backendRequest } from "@/lib/api/backend-client";
import type {
  Department,
  DepartmentPageResponse,
} from "@/lib/api/departments-api";
import {
  readDepartmentRequest,
  validDepartmentRequestOrigin,
} from "@/lib/api/department-request";

export async function GET(request: Request) {
  const search = new URL(request.url).search;
  const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;

  try {
    const response = await backendRequest<DepartmentPageResponse>(
      `/api/v1/departments${search}`,
      { method: "GET", accessToken },
    );
    return NextResponse.json(response);
  } catch (error) {
    return backendErrorResponse(error);
  }
}

export async function POST(request: Request) {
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

  const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
  try {
    const body = await readDepartmentRequest(request);
    const response = await backendRequest<Department>(
      "/api/v1/departments",
      { method: "POST", body, accessToken },
    );
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
