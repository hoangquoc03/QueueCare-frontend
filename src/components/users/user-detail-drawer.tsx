"use client";

import { Mail, Phone, X } from "lucide-react";
import type { ManagedUser } from "@/lib/mock-data/users";
import { UserAvatar } from "@/components/users/user-avatar";

type UserDetailDrawerProps = {
  user: ManagedUser;
  onClose: () => void;
  onEdit: (user: ManagedUser) => void;
};

const detailItems = [
  { key: "role", label: "Vai trò" },
  { key: "scope", label: "Phạm vi quản lý" },
  { key: "status", label: "Trạng thái" },
] as const;

function formatCreatedAt(date: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function getScopeDescription(user: ManagedUser) {
  if (user.scope === "ORGANIZATION") {
    return user.organization ?? "Chưa chọn tổ chức";
  }
  if (user.scope === "FACILITY") {
    return user.facility ?? "Chưa chọn cơ sở";
  }
  return "Toàn hệ thống";
}

export function UserDetailDrawer({
  user,
  onClose,
  onEdit,
}: UserDetailDrawerProps) {
  const values: Record<(typeof detailItems)[number]["key"], string> = {
    role: user.role,
    scope: user.scope,
    status: user.status,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#252a3a]/35"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-detail-title"
        className="flex h-full w-full max-w-[460px] flex-col bg-white shadow-[-12px_0_40px_rgba(37,42,58,0.14)]"
      >
        <div className="flex items-center justify-between border-b border-[#f0f1f5] px-5 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
              HỒ SƠ TÀI KHOẢN
            </p>
            <h2
              id="user-detail-title"
              className="mt-1 text-lg font-semibold text-foreground"
            >
              Chi tiết người dùng
            </h2>
          </div>
          <button
            type="button"
            aria-label="Đóng chi tiết người dùng"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-[#f3f5f9] hover:text-foreground"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          <div className="flex flex-col items-center rounded-2xl bg-[#f7f8fc] px-4 py-6 text-center">
            <UserAvatar name={user.name} role={user.role} size="lg" />
            <h3 className="mt-3 text-base font-semibold text-foreground">
              {user.name}
            </h3>
            <p className="mt-1 text-xs text-secondary">{user.id}</p>
            <span
              className={`mt-3 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                user.status === "ACTIVE"
                  ? "bg-[#eaf7f0] text-[#298c63]"
                  : "bg-[#fff0f1] text-[#d85f66]"
              }`}
            >
              {user.status}
            </span>
          </div>

          <div className="mt-6 space-y-5">
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9299a8]">
                Thông tin liên hệ
              </h3>
              <div className="mt-3 space-y-3">
                <div className="flex items-start gap-3">
                  <Mail
                    aria-hidden="true"
                    size={17}
                    className="mt-0.5 shrink-0 text-secondary"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] text-secondary">Email</p>
                    <p className="break-all text-sm font-medium text-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone
                    aria-hidden="true"
                    size={17}
                    className="mt-0.5 shrink-0 text-secondary"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] text-secondary">Số điện thoại</p>
                    <p className="text-sm font-medium text-foreground">
                      {user.phone || "Chưa cập nhật"}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="border-t border-[#f0f1f5] pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9299a8]">
                Quyền truy cập
              </h3>
              <dl className="mt-3 space-y-3">
                {detailItems.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3"
                  >
                    <dt className="text-xs text-secondary">{item.label}</dt>
                    <dd className="rounded-full bg-[#f3f5f9] px-2.5 py-1 text-[10px] font-semibold text-foreground">
                      {values[item.key]}
                    </dd>
                  </div>
                ))}
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-xs text-secondary">Được áp dụng cho</dt>
                  <dd className="max-w-[230px] text-right text-xs font-medium leading-5 text-foreground">
                    {getScopeDescription(user)}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="border-t border-[#f0f1f5] pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9299a8]">
                Hoạt động
              </h3>
              <dl className="mt-3 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-xs text-secondary">Ngày tạo tài khoản</dt>
                  <dd className="text-xs font-medium text-foreground">
                    {formatCreatedAt(user.createdAt)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-xs text-secondary">Hoạt động gần nhất</dt>
                  <dd className="text-xs font-medium text-foreground">
                    {user.lastActive}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </div>

        <div className="border-t border-[#f0f1f5] bg-[#fcfcfd] p-4 sm:px-6">
          <button
            type="button"
            onClick={() => onEdit(user)}
            className="h-10 w-full rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-[#5569d5]"
          >
            Chỉnh sửa người dùng
          </button>
        </div>
      </aside>
    </div>
  );
}
