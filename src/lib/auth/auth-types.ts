export type AdminScope = "SYSTEM" | "ORGANIZATION" | "FACILITY";
export type AccountRole = "ROLE_USER" | "ROLE_ADMIN";

export type Account = {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  status: "ACTIVE" | "INACTIVE" | "LOCKED" | "PENDING_VERIFICATION";
  roles: string[];
  adminScope: AdminScope | null;
  organizationId: string | null;
  facilityId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
  timestamp?: string;
};

export type ApiFieldError = {
  field: string;
  message: string;
};

export type ApiErrorEnvelope = {
  success: false;
  message: string;
  data: null;
  errors?: ApiFieldError[];
  timestamp?: string;
  path?: string;
};
