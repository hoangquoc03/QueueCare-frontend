import { apiRequest } from "@/lib/api/api-client";

export type FacilityStatus = "ACTIVE" | "INACTIVE";

export type Facility = {
  id: string;
  organizationId: string;
  name: string;
  address: string | null;
  email: string | null;
  phone: string | null;
  status: FacilityStatus;
  createdAt: string;
  updatedAt: string;
};

export type FacilityPageResponse = {
  content: Facility[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type FacilityPageRequest = {
  keyword?: string;
  address?: string;
  page: number;
  size: number;
  sort: "name,asc" | "name,desc";
};

export type FacilityRequest = {
  organizationId: string;
  name: string;
  address: string;
  email: string | null;
  phone: string | null;
};

function queryString(request: FacilityPageRequest) {
  const params = new URLSearchParams({
    page: String(request.page),
    size: String(request.size),
    sort: request.sort,
  });
  if (request.keyword?.trim()) {
    params.set("keyword", request.keyword.trim());
  }
  if (request.address?.trim()) {
    params.set("address", request.address.trim());
  }
  return params.toString();
}

export function getFacilities(request: FacilityPageRequest) {
  return apiRequest<FacilityPageResponse>(
    `/api/facilities?${queryString(request)}`,
  );
}

export function getFacility(id: string) {
  return apiRequest<Facility>(`/api/facilities/${encodeURIComponent(id)}`);
}

export function createFacility(request: FacilityRequest) {
  return apiRequest<Facility>("/api/facilities", {
    method: "POST",
    body: JSON.stringify(request),
    expectedStatus: 201,
  });
}

export function updateFacility(id: string, request: FacilityRequest) {
  return apiRequest<Facility>(`/api/facilities/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(request),
    expectedStatus: 200,
  });
}

export function deactivateFacility(id: string) {
  return apiRequest<Facility>(
    `/api/facilities/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status: "INACTIVE" }),
      expectedStatus: 200,
    },
  );
}

export function getFacilitiesByOrganization(
  organizationId: string,
  request: FacilityPageRequest,
) {
  return apiRequest<FacilityPageResponse>(
    `/api/organizations/${encodeURIComponent(organizationId)}/facilities?${queryString(request)}`,
  );
}

export function getAllActiveFacilities() {
  const request = {
    page: 0,
    size: 100,
    sort: "name,asc" as const,
  };
  return getFacilities(request).then(async (firstResponse) => {
    const firstPage = firstResponse.data;
    if (firstPage.totalPages <= 1) {
      return firstPage.content;
    }

    const remainingPages = await Promise.all(
      Array.from({ length: firstPage.totalPages - 1 }, (_, index) =>
        getFacilities({ ...request, page: index + 1 }),
      ),
    );
    return [
      ...firstPage.content,
      ...remainingPages.flatMap((response) => response.data.content),
    ];
  });
}
