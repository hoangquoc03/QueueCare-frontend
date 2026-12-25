import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ACCESS_TOKEN_COOKIE } from "@/lib/api/auth-cookie-names";
import { backendErrorResponse } from "@/lib/api/backend-response";
import { backendRequest } from "@/lib/api/backend-client";
import type {
  Organization,
  OrganizationPageResponse,
} from "@/lib/api/organizations-api";
import { validDepartmentRequestOrigin } from "@/lib/api/department-request";
import { readOrganizationRequest } from "@/lib/api/organization-request";

const FORWARDED_QUERY_PARAMETERS = ["keyword", "page", "size", "sort"] as const;

export async function GET(request: Request) {
  const incomingParameters = new URL(request.url).searchParams;
  const forwardedParameters = new URLSearchParams();

  for (const parameter of FORWARDED_QUERY_PARAMETERS) {
    for (const value of incomingParameters.getAll(parameter)) {
      forwardedParameters.append(parameter, value);
    }
  }

  const query = forwardedParameters.toString();
  const path = query
    ? `/api/v1/organizations?${query}`
    : "/api/v1/organizations";
  const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;

  try {
    const response = await backendRequest<OrganizationPageResponse>(path, {
      method: "GET",
      accessToken,
    });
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

  try {
    const body = await readOrganizationRequest(request);
    const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
    const response = await backendRequest<Organization>(
      "/api/v1/organizations",
      {
        method: "POST",
        body,
        accessToken,
        expectedStatus: 201,
      },
    );
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
