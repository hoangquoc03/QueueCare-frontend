import { NextResponse } from "next/server";
import { BackendApiError } from "@/lib/api/backend-client";

export function backendErrorResponse(error: unknown) {
  const status = error instanceof BackendApiError ? error.status : 500;
  const message =
    error instanceof BackendApiError
      ? error.message
      : "Đã xảy ra lỗi khi kết nối dịch vụ.";
  const errors = error instanceof BackendApiError ? error.fieldErrors : [];
  return NextResponse.json(
    { success: false, message, data: null, errors },
    { status },
  );
}
