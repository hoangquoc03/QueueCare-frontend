import { apiRequest } from "@/lib/api/api-client";

export type OrganizationStatus = "ACTIVE" | "INACTIVE";

export type Organization = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  status: OrganizationStatus;
  createdAt: string;
  updatedAt: string;
};

export type OrganizationPageResponse = {
  content: Organization[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type OrganizationPageRequest = {
  keyword?: string;
  page: number;
  size: number;
  sort: "name,asc" | "name,desc";
};

export type OrganizationRequest = {
  name: string;
  email: string | null;
  phone: string | null;
};

export type CreateOrganizationRequest = OrganizationRequest;

export function getOrganizations(request: OrganizationPageRequest) {
  const parameters = new URLSearchParams({
    page: String(request.page),
    size: String(request.size),
    sort: request.sort,
  });

  if (request.keyword?.trim()) {
    parameters.set("keyword", request.keyword.trim());
  }

  return apiRequest<OrganizationPageResponse>(
    `/api/organizations?${parameters.toString()}`,
  );
}

export function getOrganization(id: string) {
  return apiRequest<Organization>(
    `/api/organizations/${encodeURIComponent(id)}`,
  );
}

export function createOrganization(request: OrganizationRequest) {
  return apiRequest<Organization>("/api/organizations", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export function updateOrganization(id: string, request: OrganizationRequest) {
  return apiRequest<Organization>(
    `/api/organizations/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(request),
    },
  );
}
