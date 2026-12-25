"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  facilities,
  organizations,
  type ManagedUser,
  type UserFormValues,
  type UserScope,
} from "@/lib/mock-data/users";

type UserFormDialogProps = {
  user?: ManagedUser;
  onClose: () => void;
  onSubmit: (values: UserFormValues) => void;
};

const fieldClassName =
  "mt-1.5 h-10 w-full rounded-xl border border-[#e8eaf1] bg-[#fafbfc] px-3 text-sm text-foreground outline-none transition focus:border-[#aeb9f5] focus:bg-white focus:ring-2 focus:ring-[#6478e8]/10";

export function UserFormDialog({
  user,
  onClose,
  onSubmit,
}: UserFormDialogProps) {
  const [scope, setScope] = useState<UserScope | "">(user?.scope ?? "");
  const [validationMessage, setValidationMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) {
      return;
    }

    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    if (!name) {
      setValidationMessage("Vui lòng nhập họ và tên.");
      return;
    }

    setValidationMessage("");
    const scopeValue = String(formData.get("scope")) as UserScope;
    onSubmit({
      name,
      email: String(formData.get("email") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      role: String(formData.get("role")) as UserFormValues["role"],
      scope: scopeValue,
      status: String(formData.get("status")) as UserFormValues["status"],
      organization:
        scopeValue === "ORGANIZATION"
          ? String(formData.get("organization") ?? "")
          : undefined,
      facility:
        scopeValue === "FACILITY"
          ? String(formData.get("facility") ?? "")
          : undefined,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#252a3a]/35 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-form-title"
        className="max-h-[calc(100dvh-1.5rem)] w-full max-w-[560px] overflow-y-auto rounded-2xl bg-white shadow-[0_20px_60px_rgba(37,42,58,0.2)] sm:max-h-[calc(100dvh-2.5rem)]"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#f0f1f5] bg-white px-5 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
              QUẢN LÝ TÀI KHOẢN
            </p>
            <h2
              id="user-form-title"
              className="mt-1 text-lg font-semibold text-foreground"
            >
              {user ? "Chỉnh sửa người dùng" : "Thêm người dùng"}
            </h2>
            <p className="mt-1 text-xs text-secondary">
              Cập nhật thông tin tài khoản trong dữ liệu minh họa.
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng biểu mẫu"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-[#f3f5f9] hover:text-foreground"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
            <label className="text-xs font-medium text-foreground sm:col-span-2">
              Họ và tên <span className="text-[#e76f75]">*</span>
              <input
                autoFocus
                name="name"
                required
                defaultValue={user?.name ?? ""}
                placeholder="Nhập họ và tên"
                className={fieldClassName}
              />
            </label>

            <label className="text-xs font-medium text-foreground">
              Email <span className="text-[#e76f75]">*</span>
              <input
                type="email"
                name="email"
                required
                defaultValue={user?.email ?? ""}
                placeholder="ten@benh-vien.vn"
                className={fieldClassName}
              />
            </label>

            <label className="text-xs font-medium text-foreground">
              Số điện thoại
              <input
                type="tel"
                name="phone"
                defaultValue={user?.phone ?? ""}
                placeholder="0900 000 000"
                className={fieldClassName}
              />
            </label>

            <label className="text-xs font-medium text-foreground">
              Vai trò <span className="text-[#e76f75]">*</span>
              <select
                name="role"
                required
                defaultValue={user?.role ?? ""}
                className={fieldClassName}
              >
                <option value="" disabled>
                  Chọn vai trò
                </option>
                <option value="ROLE_USER">ROLE_USER</option>
                <option value="ROLE_ADMIN">ROLE_ADMIN</option>
              </select>
            </label>

            <label className="text-xs font-medium text-foreground">
              Phạm vi quản lý <span className="text-[#e76f75]">*</span>
              <select
                name="scope"
                required
                value={scope}
                onChange={(event) =>
                  setScope(event.target.value as UserScope | "")
                }
                className={fieldClassName}
              >
                <option value="" disabled>
                  Chọn phạm vi
                </option>
                <option value="SYSTEM">SYSTEM</option>
                <option value="ORGANIZATION">ORGANIZATION</option>
                <option value="FACILITY">FACILITY</option>
              </select>
              {scope && (
                <span className="mt-1.5 block text-[11px] font-normal leading-4 text-secondary">
                  {scope === "SYSTEM" &&
                    "Tài khoản áp dụng trên toàn hệ thống."}
                  {scope === "ORGANIZATION" &&
                    "Chọn tổ chức mà tài khoản này quản lý."}
                  {scope === "FACILITY" &&
                    "Chọn cơ sở y tế mà tài khoản này quản lý."}
                </span>
              )}
            </label>

            {scope === "ORGANIZATION" && (
              <label className="text-xs font-medium text-foreground sm:col-span-2">
                Tổ chức quản lý <span className="text-[#e76f75]">*</span>
                <select
                  key="organization"
                  name="organization"
                  required
                  defaultValue={user?.organization ?? ""}
                  className={fieldClassName}
                >
                  <option value="" disabled>
                    Chọn tổ chức
                  </option>
                  {organizations.map((organization) => (
                    <option key={organization} value={organization}>
                      {organization}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {scope === "FACILITY" && (
              <label className="text-xs font-medium text-foreground sm:col-span-2">
                Cơ sở y tế <span className="text-[#e76f75]">*</span>
                <select
                  key="facility"
                  name="facility"
                  required
                  defaultValue={user?.facility ?? ""}
                  className={fieldClassName}
                >
                  <option value="" disabled>
                    Chọn cơ sở y tế
                  </option>
                  {facilities.map((facility) => (
                    <option key={facility} value={facility}>
                      {facility}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="text-xs font-medium text-foreground sm:col-span-2">
              Trạng thái <span className="text-[#e76f75]">*</span>
              <select
                name="status"
                required
                defaultValue={user?.status ?? "ACTIVE"}
                className={fieldClassName}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </label>

            {validationMessage && (
              <p
                role="alert"
                className="text-xs font-medium text-[#d85f66] sm:col-span-2"
              >
                {validationMessage}
              </p>
            )}
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-[#f0f1f5] bg-[#fcfcfd] px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-xl border border-[#e8eaf1] bg-white px-4 text-sm font-medium text-secondary transition-colors hover:bg-[#f7f8fc] hover:text-foreground"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-[0_6px_14px_rgba(100,120,232,0.2)] transition hover:bg-[#5569d5] active:scale-[0.99]"
            >
              {user ? "Lưu thay đổi" : "Thêm người dùng"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
