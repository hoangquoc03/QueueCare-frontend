"use client";

import { useState } from "react";
import { Ellipsis, Eye, Pencil, UserRound } from "lucide-react";
import type {
  ManagedUser,
  UserRole,
  UserScope,
  UserStatus,
} from "@/lib/mock-data/users";
import { UserAvatar } from "@/components/users/user-avatar";

type UsersTableProps = {
  users: ManagedUser[];
  onView: (user: ManagedUser) => void;
  onEdit: (user: ManagedUser) => void;
};

const roleStyles: Record<UserRole, string> = {
  ROLE_USER: "bg-[#eef0ff] text-[#596bd0]",
  ROLE_ADMIN: "bg-[#f2efff] text-[#7866c9]",
};

const scopeStyles: Record<UserScope, string> = {
  SYSTEM: "bg-[#eef0ff] text-[#596bd0]",
  ORGANIZATION: "bg-[#eaf7f0] text-[#298c63]",
  FACILITY: "bg-[#fff6e5] text-[#ad7718]",
};

const statusStyles: Record<UserStatus, string> = {
  ACTIVE: "bg-[#eaf7f0] text-[#298c63]",
  INACTIVE: "bg-[#fff0f1] text-[#d85f66]",
};

function formatCreatedAt(date: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function EmptyUsersState() {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-[#f3f5f9] text-secondary">
        <UserRound aria-hidden="true" size={21} />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-foreground">
        Không tìm thấy người dùng
      </h3>
      <p className="mt-1 max-w-sm text-xs leading-5 text-secondary">
        Hãy thử thay đổi từ khóa tìm kiếm hoặc bộ lọc để xem thêm kết quả.
      </p>
    </div>
  );
}

export function UsersTable({ users, onView, onEdit }: UsersTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1080px] table-fixed border-collapse text-left">
        <colgroup>
          <col className="w-[165px]" />
          <col className="w-[190px]" />
          <col className="w-[112px]" />
          <col className="w-[105px]" />
          <col className="w-[125px]" />
          <col className="w-[95px]" />
          <col className="w-[100px]" />
          <col className="w-[120px]" />
          <col className="w-[68px]" />
        </colgroup>
        <thead>
          <tr className="border-y border-[#f0f1f5] bg-[#fafbfc] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#9299a8]">
            <th scope="col" className="px-3 py-3.5">Người dùng</th>
            <th scope="col" className="px-3 py-3.5">Email</th>
            <th scope="col" className="px-3 py-3.5">Số điện thoại</th>
            <th scope="col" className="px-3 py-3.5">Vai trò</th>
            <th scope="col" className="px-3 py-3.5">Phạm vi</th>
            <th scope="col" className="px-3 py-3.5">Trạng thái</th>
            <th scope="col" className="px-3 py-3.5">Ngày tạo</th>
            <th scope="col" className="px-3 py-3.5">Hoạt động cuối</th>
            <th scope="col" className="px-3 py-3.5 text-center">Thao tác</th>
          </tr>
        </thead>
        {users.length > 0 && (
          <tbody className="divide-y divide-[#f1f2f6]">
            {users.map((user) => (
              <tr
                key={user.id}
                className="text-xs transition-colors hover:bg-[#fbfbfe]"
              >
                <td className="px-3 py-3.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar name={user.name} role={user.role} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">
                        {user.name}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-secondary">
                        {user.id}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="truncate px-3 py-3.5 text-secondary">
                  {user.email}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-secondary">
                  {user.phone || "—"}
                </td>
                <td className="px-3 py-3.5">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold ${roleStyles[user.role]}`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="px-3 py-3.5">
                  <div className="min-w-0">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold ${scopeStyles[user.scope]}`}
                    >
                      {user.scope}
                    </span>
                    {user.scope === "ORGANIZATION" && user.organization && (
                      <p
                        title={user.organization}
                        className="mt-1 truncate text-[10px] text-secondary"
                      >
                        {user.organization}
                      </p>
                    )}
                    {user.scope === "FACILITY" && user.facility && (
                      <p
                        title={user.facility}
                        className="mt-1 truncate text-[10px] text-secondary"
                      >
                        {user.facility}
                      </p>
                    )}
                  </div>
                </td>
                <td className="px-3 py-3.5">
                  <span
                    className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${statusStyles[user.status]}`}
                  >
                    {user.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-secondary">
                  {formatCreatedAt(user.createdAt)}
                </td>
                <td className="px-3 py-3.5 text-secondary">
                  <span className="block truncate" title={user.lastActive}>
                    {user.lastActive}
                  </span>
                </td>
                <td className="px-3 py-3.5 text-center">
                  <div className="relative inline-flex">
                    <button
                      type="button"
                      aria-label={`Thao tác với ${user.name}`}
                      aria-haspopup="menu"
                      aria-expanded={openMenuId === user.id}
                      onClick={() =>
                        setOpenMenuId((openId) =>
                          openId === user.id ? null : user.id,
                        )
                      }
                      className="inline-flex size-8 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-[#eef0ff] hover:text-primary"
                    >
                      <Ellipsis aria-hidden="true" size={18} />
                    </button>
                    {openMenuId === user.id && (
                      <div
                        role="menu"
                        aria-label={`Thao tác ${user.name}`}
                        className="absolute right-0 top-9 z-20 w-40 rounded-xl border border-[#eaecf2] bg-white p-1.5 text-left shadow-[0_12px_28px_rgba(37,42,58,0.12)]"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            onView(user);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-secondary transition-colors hover:bg-[#f5f6fa] hover:text-foreground"
                        >
                          <Eye aria-hidden="true" size={15} />
                          Xem chi tiết
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            onEdit(user);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-secondary transition-colors hover:bg-[#f5f6fa] hover:text-foreground"
                        >
                          <Pencil aria-hidden="true" size={15} />
                          Chỉnh sửa
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        )}
      </table>
      {users.length === 0 && <EmptyUsersState />}
    </div>
  );
}
