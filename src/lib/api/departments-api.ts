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

export type DepartmentPageResponse = {
  content: Department[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type DepartmentPageRequest = {
  keyword?: string;
  page: number;
  size: number;
  sort: "name,asc" | "name,desc";
};

export type DepartmentRequest = {
  facilityId: string;
  name: string;
  description: string | null;
};

function queryString(request: DepartmentPageRequest) {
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
  request: DepartmentPageRequest & { facilityId?: string },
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
