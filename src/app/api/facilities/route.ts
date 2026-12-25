import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { backendErrorResponse } from "@/lib/api/backend-response";
import { ACCESS_TOKEN_COOKIE } from "@/lib/api/auth-cookie-names";
import { backendRequest } from "@/lib/api/backend-client";
import type { FacilityPageResponse } from "@/lib/api/departments-api";

export async function GET(request: Request) {
  const search = new URL(request.url).search;
  const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;

  try {
    const response = await backendRequest<FacilityPageResponse>(
      `/api/v1/facilities${search}`,
      { method: "GET", accessToken },
    );
    return NextResponse.json(response);
  } catch (error) {
    return backendErrorResponse(error);
  }
}
