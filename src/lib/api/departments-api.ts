import { apiRequest } from "@/lib/api/api-client";

export type DepartmentStatus = "ACTIVE" | "INACTIVE";

export type Department = {
  id: string;
  facilityId: string;
  name: string;
  description: string | null;
  status: DepartmentStatus;
  createdAt: string;
  updatedAt: string;
};

export type Facility = {
  id: string;
  organizationId: string;
  name: string;
  address: string | null;
  email: string | null;
  phone: string | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
};

export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type DepartmentPageResponse = PageResponse<Department>;
export type FacilityPageResponse = PageResponse<Facility>;

export type DepartmentRequest = {
  facilityId: string;
  name: string;
  description: string | null;
};

export type DiscoveryPageRequest = {
  keyword?: string;
  page: number;
  size: number;
  sort: "name,asc" | "name,desc";
};

function queryString(request: DiscoveryPageRequest) {
  const params = new URLSearchParams({
    page: String(request.page),
    size: String(request.size),
    sort: request.sort,
  });
  if (request.keyword?.trim()) {
    params.set("keyword", request.keyword.trim());
  }
  return params.toString();
}

export function getDepartments(
  request: DiscoveryPageRequest & { facilityId?: string },
) {
  const query = queryString(request);
  const path = request.facilityId
    ? `/api/facilities/${encodeURIComponent(request.facilityId)}/departments`
    : "/api/departments";
  return apiRequest<DepartmentPageResponse>(`${path}?${query}`);
}

export function getDepartment(id: string) {
  return apiRequest<Department>(`/api/departments/${encodeURIComponent(id)}`);
}

export function createDepartment(request: DepartmentRequest) {
  return apiRequest<Department>("/api/departments", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export function updateDepartment(
  id: string,
  request: DepartmentRequest,
) {
  return apiRequest<Department>(`/api/departments/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(request),
  });
}

export function deactivateDepartment(id: string) {
  return apiRequest<Department>(
    `/api/departments/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status: "INACTIVE" }),
    },
  );
}

export function getFacilities(request: DiscoveryPageRequest) {
  return apiRequest<FacilityPageResponse>(
    `/api/facilities?${queryString(request)}`,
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

