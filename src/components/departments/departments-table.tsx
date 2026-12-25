import { Building2 } from "lucide-react";
import type { Department } from "@/lib/api/departments-api";
import type { Facility } from "@/lib/api/facilities-api";
import { DataTable, EmptyState } from "@/components/shared";
import { DepartmentStatusBadge } from "@/components/departments/department-status-badge";

type DepartmentsTableProps = {
  departments: Department[];
  facilitiesById: ReadonlyMap<string, Facility>;
  page: number;
  pageSize: number;
  loading: boolean;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

function TableSkeleton() {
  return (
    <tbody className="divide-y divide-[#EDF2F2]">
      {Array.from({ length: 5 }, (_, row) => (
        <tr key={row}>
          {Array.from({ length: 7 }, (_, cell) => (
            <td key={cell} className="px-3 py-4 sm:px-4">
              <span className="block h-4 animate-pulse rounded bg-[#E4EDF6]" />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

export function DepartmentsTable({
  departments,
  facilitiesById,
  page,
  pageSize,
  loading,
}: DepartmentsTableProps) {
  return (
    <>
      <DataTable tableClassName="min-w-[980px]">
        <thead>
          <tr className="border-y border-[#EDF2F2] bg-[#F8FBFB] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#617780]">
            <th scope="col" className="w-16 px-3 py-3.5 sm:px-4">
              STT
            </th>
            <th scope="col" className="min-w-48 px-3 py-3.5 sm:px-4">
              Tên khoa/phòng
            </th>
            <th scope="col" className="min-w-44 px-3 py-3.5 sm:px-4">
              Cơ sở y tế
            </th>
            <th scope="col" className="min-w-52 px-3 py-3.5 sm:px-4">
              Mô tả
            </th>
            <th scope="col" className="w-36 px-3 py-3.5 sm:px-4">
              Trạng thái
            </th>
            <th scope="col" className="w-32 px-3 py-3.5 sm:px-4">
              Ngày tạo
            </th>
            <th scope="col" className="w-20 px-3 py-3.5 sm:px-4">
              Thao tác
            </th>
          </tr>
        </thead>
        {loading ? (
          <TableSkeleton />
        ) : departments.length > 0 ? (
          <tbody className="divide-y divide-[#EDF2F2]">
            {departments.map((department, index) => {
              const facility = facilitiesById.get(department.facilityId);
              return (
                <tr
                  key={department.id}
                  className="text-xs transition-colors hover:bg-[#F8FBFB]"
                >
                  <td className="px-3 py-4 text-[#617780] sm:px-4">
                    {page * pageSize + index + 1}
                  </td>
                  <td className="px-3 py-4 sm:px-4">
                    <p className="font-semibold text-[#263B45]">
                      {department.name}
                    </p>
                    <p
                      className="mt-1 truncate text-[10px] text-[#82949A]"
                      title={department.id}
                    >
                      {department.id}
                    </p>
                  </td>
                  <td className="px-3 py-4 sm:px-4">
                    <p className="font-medium text-[#263B45]">
                      {facility?.name ?? "Không tải được tên cơ sở"}
                    </p>
                    {!facility && (
                      <p
                        className="mt-1 truncate text-[10px] text-[#82949A]"
                        title={department.facilityId}
                      >
                        {department.facilityId}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-4 text-[#617780] sm:px-4">
                    <p
                      className="line-clamp-2 max-w-xs leading-5"
                      title={department.description ?? undefined}
                    >
                      {department.description || "—"}
                    </p>
                  </td>
                  <td className="px-3 py-4 sm:px-4">
                    <DepartmentStatusBadge status={department.status} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-[#617780] sm:px-4">
                    {formatDate(department.createdAt)}
                  </td>
                  <td
                    className="px-3 py-4 text-[#82949A] sm:px-4"
                    aria-label="Thao tác được bổ sung ở các giai đoạn tiếp theo"
                    title="Thao tác quản trị được bổ sung ở các giai đoạn tiếp theo"
                  >
                    —
                  </td>
                </tr>
              );
            })}
          </tbody>
        ) : null}
      </DataTable>
      {!loading && departments.length === 0 && (
        <EmptyState
          icon={Building2}
          title="Không tìm thấy khoa/phòng đang hoạt động"
          description="Thử thay đổi từ khóa hoặc cơ sở y tế. Danh sách này chỉ bao gồm khoa/phòng ACTIVE theo API backend."
        />
      )}
    </>
  );
}
