import { BackendApiError } from "@/lib/api/backend-client";
import type { OrganizationRequest } from "@/lib/api/organizations-api";

export async function readOrganizationRequest(
  request: Request,
): Promise<OrganizationRequest> {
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
    typeof body.name !== "string" ||
    (body.email !== undefined &&
      body.email !== null &&
      typeof body.email !== "string") ||
    (body.phone !== undefined &&
      body.phone !== null &&
      typeof body.phone !== "string")
  ) {
    throw new BackendApiError(400, "Thông tin tổ chức không hợp lệ.");
  }

  const name = body.name.trim();
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";

  if (!name || name.length > 150) {
    throw new BackendApiError(
      400,
      "Tên tổ chức là bắt buộc và không được vượt quá 150 ký tự.",
      [{ field: "name", message: "Tên tổ chức không hợp lệ." }],
    );
  }
  if (email.length > 254) {
    throw new BackendApiError(400, "Email không được vượt quá 254 ký tự.", [
      { field: "email", message: "Email không được vượt quá 254 ký tự." },
    ]);
  }
  if (phone && !/^\+?[0-9][0-9 ()-]{6,19}$/.test(phone)) {
    throw new BackendApiError(400, "Số điện thoại không hợp lệ.", [
      { field: "phone", message: "Số điện thoại không hợp lệ." },
    ]);
  }

  return {
    name,
    email: email || null,
    phone: phone || null,
  };
}
