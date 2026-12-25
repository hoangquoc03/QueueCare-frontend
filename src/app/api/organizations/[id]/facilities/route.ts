import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { backendErrorResponse } from "@/lib/api/backend-response";
import { ACCESS_TOKEN_COOKIE } from "@/lib/api/auth-cookie-names";
import { BackendApiError, backendRequest } from "@/lib/api/backend-client";
import type { FacilityPageResponse } from "@/lib/api/facilities-api";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FORWARDED_QUERY_PARAMETERS = [
  "keyword",
  "address",
  "page",
  "size",
  "sort",
] as const;

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  try {
    if (!UUID_PATTERN.test(id)) {
      throw new BackendApiError(400, "Mã tổ chức không đúng định dạng.");
    }

    const incomingParameters = new URL(request.url).searchParams;
    const forwardedParameters = new URLSearchParams();
    for (const parameter of FORWARDED_QUERY_PARAMETERS) {
      for (const value of incomingParameters.getAll(parameter)) {
        forwardedParameters.append(parameter, value);
      }
    }

    const query = forwardedParameters.toString();
    const path = `/api/v1/organizations/${encodeURIComponent(id)}/facilities${query ? `?${query}` : ""}`;
    const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
    const response = await backendRequest<FacilityPageResponse>(path, {
      method: "GET",
      accessToken,
    });
    return NextResponse.json(response);
  } catch (error) {
    return backendErrorResponse(error);
  }
}
