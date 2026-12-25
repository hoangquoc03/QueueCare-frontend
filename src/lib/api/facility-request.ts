import { BackendApiError } from "@/lib/api/backend-client";
import type { FacilityRequest } from "@/lib/api/facilities-api";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9][0-9 ()-]{6,19}$/;

export async function readFacilityRequest(
  request: Request,
): Promise<FacilityRequest> {
  let value: unknown;
  try {
    value = await request.json();
  } catch {
    throw new BackendApiError(400, "Nội dung yêu cầu không đúng định dạng.");
  }

  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new BackendApiError(400, "Nội dung yêu cầu không đúng định dạng.");
  }

  const body = value as Record<string, unknown>;
  if (
    typeof body.organizationId !== "string" ||
    typeof body.name !== "string" ||
    typeof body.address !== "string" ||
    (body.email !== undefined &&
      body.email !== null &&
      typeof body.email !== "string") ||
    (body.phone !== undefined &&
      body.phone !== null &&
      typeof body.phone !== "string")
  ) {
    throw new BackendApiError(400, "Thông tin cơ sở y tế không hợp lệ.");
  }

  const organizationId = body.organizationId.trim();
  const name = body.name.trim();
  const address = body.address.trim();
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const errors = [];

  if (!UUID_PATTERN.test(organizationId)) {
    errors.push({
      field: "organizationId",
      message: "Tổ chức không đúng định dạng.",
    });
  }
  if (!name || name.length > 150) {
    errors.push({
      field: "name",
      message: "Tên cơ sở là bắt buộc và không được vượt quá 150 ký tự.",
    });
  }
  if (!address || address.length > 500) {
    errors.push({
      field: "address",
      message: "Địa chỉ là bắt buộc và không được vượt quá 500 ký tự.",
    });
  }
  if (
    email.length > 254 ||
    (email !== "" && !EMAIL_PATTERN.test(email))
  ) {
    errors.push({
      field: "email",
      message: "Email không đúng định dạng hoặc vượt quá 254 ký tự.",
    });
  }
  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.push({
      field: "phone",
      message: "Số điện thoại không hợp lệ.",
    });
  }

  if (errors.length > 0) {
    throw new BackendApiError(
      400,
      "Thông tin cơ sở y tế không hợp lệ.",
      errors,
    );
  }

  return {
    organizationId,
    name,
    address,
    email: email || null,
    phone: phone || null,
  };
}
