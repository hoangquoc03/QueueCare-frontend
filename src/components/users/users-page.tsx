"use client";

import { useMemo, useState } from "react";
import { Download, UserPlus, X } from "lucide-react";
import {
  mockUsers,
  type ManagedUser,
  type UserFormValues,
} from "@/lib/mock-data/users";
import { UserDetailDrawer } from "@/components/users/user-detail-drawer";
import { UserFormDialog } from "@/components/users/user-form-dialog";
import { UsersOverview } from "@/components/users/users-overview";
import { UsersPagination } from "@/components/users/users-pagination";
import { UsersTable } from "@/components/users/users-table";
import { UsersToolbar, type UserFilters } from "@/components/users/users-toolbar";

const initialFilters: UserFilters = {
  search: "",
  role: "ALL",
  scope: "ALL",
  status: "ALL",
};

function escapeCsv(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function exportUsers(users: ManagedUser[]) {
  const headers = [
    "Họ và tên",
    "Email",
    "Số điện thoại",
    "Vai trò",
    "Phạm vi",
    "Tổ chức",
    "Cơ sở",
    "Trạng thái",
    "Ngày tạo",
    "Hoạt động cuối",
  ];
  const rows = users.map((user) => [
    user.name,
    user.email,
    user.phone,
    user.role,
    user.scope,
    user.organization ?? "",
    user.facility ?? "",
    user.status,
    user.createdAt,
    user.lastActive,
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map((value) => escapeCsv(value)).join(","))
    .join("\r\n");
  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "queuecare-users.csv";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function UsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>(mockUsers);
  const [filters, setFilters] = useState<UserFilters>(initialFilters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [formUser, setFormUser] = useState<
    ManagedUser | null | undefined
  >(undefined);
  const [detailUser, setDetailUser] = useState<ManagedUser | null>(null);
  const [toastMessage, setToastMessage] = useState("");

  const filteredUsers = useMemo(() => {
    const query = filters.search.trim().toLocaleLowerCase("vi");
    return users.filter((user) => {
      const matchesSearch =
        !query ||
        [user.name, user.email, user.phone].some((value) =>
          value.toLocaleLowerCase("vi").includes(query),
        );
      const matchesRole = filters.role === "ALL" || user.role === filters.role;
      const matchesScope =
        filters.scope === "ALL" || user.scope === filters.scope;
      const matchesStatus =
        filters.status === "ALL" || user.status === filters.status;

      return matchesSearch && matchesRole && matchesScope && matchesStatus;
    });
  }, [users, filters]);

  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pagedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function showToast(message: string) {
    setToastMessage(message);
  }

  function handleSave(values: UserFormValues) {
    if (formUser) {
      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === formUser.id ? { ...user, ...values } : user,
        ),
      );
      showToast("Thông tin người dùng đã được cập nhật.");
    } else {
      const newUser: ManagedUser = {
        ...values,
        id: `USR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        createdAt: new Date().toISOString().slice(0, 10),
        lastActive: "Chưa đăng nhập",
      };
      setUsers((currentUsers) => [newUser, ...currentUsers]);
      setFilters(initialFilters);
      setPage(1);
      showToast("Đã thêm người dùng vào danh sách minh họa.");
    }

    setFormUser(undefined);
  }

  function handleEdit(user: ManagedUser) {
    setDetailUser(null);
    setFormUser(user);
  }

  function resetFilters() {
    setFilters(initialFilters);
    setPage(1);
  }

  return (
    <div className="space-y-5 pb-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-primary">
            QUẢN TRỊ HỆ THỐNG
          </p>
          <h1 className="mt-1 text-[26px] font-semibold tracking-tight text-foreground sm:text-[30px]">
            Quản lý người dùng
          </h1>
          <p className="mt-1 text-sm text-secondary sm:text-[15px]">
            Quản lý tài khoản và quyền truy cập hệ thống.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => exportUsers(filteredUsers)}
            disabled={filteredUsers.length === 0}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-[#e5e8f0] bg-white px-3 text-sm font-medium text-secondary shadow-[0_4px_14px_rgba(37,42,58,0.04)] transition-colors hover:bg-[#f7f8fc] hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none sm:px-4"
          >
            <Download aria-hidden="true" size={16} />
            Export
          </button>
          <button
            type="button"
            onClick={() => setFormUser(null)}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-sm font-semibold text-white shadow-[0_6px_14px_rgba(100,120,232,0.2)] transition hover:bg-[#5569d5] active:scale-[0.99] sm:flex-none sm:px-4"
          >
            <UserPlus aria-hidden="true" size={16} />
            Thêm người dùng
          </button>
        </div>
      </section>

      <UsersOverview users={users} />

      <UsersToolbar
        filters={filters}
        onChange={(nextFilters) => {
          setFilters(nextFilters);
          setPage(1);
        }}
        onReset={resetFilters}
      />

      {toastMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#ccebd9] bg-[#eff9f3] px-4 py-3 text-sm text-[#287d58]"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => setToastMessage("")}
            className="flex size-7 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-[#dff2e7]"
          >
            <X aria-hidden="true" size={15} />
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-white/80 bg-white shadow-[0_8px_24px_rgba(37,42,58,0.045)]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Danh sách người dùng
            </h2>
            <p className="mt-1 text-xs text-secondary">
              Tài khoản và phạm vi quản lý trong hệ thống
            </p>
          </div>
          <span className="rounded-full bg-[#f3f5f9] px-2.5 py-1 text-[10px] font-medium text-secondary">
            Dữ liệu minh họa
          </span>
        </div>
        <UsersTable
          users={pagedUsers}
          onView={setDetailUser}
          onEdit={handleEdit}
        />
        <UsersPagination
          totalUsers={filteredUsers.length}
          page={currentPage}
          pageSize={pageSize}
          pageCount={pageCount}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </section>

      {formUser !== undefined && (
        <UserFormDialog
          key={formUser?.id ?? "new-user"}
          user={formUser ?? undefined}
          onClose={() => setFormUser(undefined)}
          onSubmit={handleSave}
        />
      )}

      {detailUser && (
        <UserDetailDrawer
          user={detailUser}
          onClose={() => setDetailUser(null)}
          onEdit={handleEdit}
        />
      )}
    </div>
  );
}
