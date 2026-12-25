import Link from "next/link";
import { Eye, Hospital } from "lucide-react";
import type { Facility } from "@/lib/api/facilities-api";
import { DataTable, EmptyState } from "@/components/shared";
import { FacilityStatusBadge } from "@/components/facilities/facility-status-badge";

type FacilitiesTableProps = {
  facilities: Facility[];
  organizationsById: ReadonlyMap<string, string>;
  page: number;
  pageSize: number;
  loading: boolean;
  organizationsLoading: boolean;
  keyword: string;
  address: string;
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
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

export function FacilitiesTable({
  facilities,
  organizationsById,
  page,
  pageSize,
  loading,
  organizationsLoading,
  keyword,
  address,
}: FacilitiesTableProps) {
  return (
    <>
      <DataTable tableClassName="min-w-[980px]">
        <thead>
          <tr className="border-y border-[#EDF2F2] bg-[#F8FBFB] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#617780]">
            <th scope="col" className="w-16 px-3 py-3.5 sm:px-4">
              STT
            </th>
            <th scope="col" className="min-w-48 px-3 py-3.5 sm:px-4">
              Tên cơ sở
            </th>
            <th scope="col" className="min-w-44 px-3 py-3.5 sm:px-4">
              Tổ chức
            </th>
            <th scope="col" className="min-w-52 px-3 py-3.5 sm:px-4">
              Địa chỉ
            </th>
            <th scope="col" className="min-w-48 px-3 py-3.5 sm:px-4">
              Email
            </th>
            <th scope="col" className="w-32 px-3 py-3.5 sm:px-4">
              Trạng thái
            </th>
            <th scope="col" className="w-32 px-3 py-3.5 sm:px-4">
              Ngày tạo
            </th>
            <th scope="col" className="w-24 px-3 py-3.5 sm:px-4">
              Thao tác
            </th>
          </tr>
        </thead>
        {loading ? (
          <TableSkeleton />
        ) : facilities.length > 0 ? (
          <tbody className="divide-y divide-[#EDF2F2]">
            {facilities.map((facility, index) => (
              <tr
                key={facility.id}
                className="text-xs transition-colors hover:bg-[#F8FBFB]"
              >
                <td className="px-3 py-4 text-[#617780] sm:px-4">
                  {page * pageSize + index + 1}
                </td>
                <td className="px-3 py-4 sm:px-4">
                  <p className="font-semibold text-[#263B45]">
                    {facility.name}
                  </p>
                  <p
                    className="mt-1 truncate text-[10px] text-[#82949A]"
                    title={facility.id}
                  >
                    {facility.id}
                  </p>
                </td>
                <td className="px-3 py-4 sm:px-4">
                  <p className="font-medium text-[#263B45]">
                    {organizationsById.get(facility.organizationId) ??
                      (organizationsLoading
                        ? "Đang tra cứu..."
                        : "Không xác định")}
                  </p>
                  <p
                    className="mt-1 truncate text-[10px] text-[#82949A]"
                    title={facility.organizationId}
                  >
                    {facility.organizationId}
                  </p>
                </td>
                <td className="px-3 py-4 text-[#617780] sm:px-4">
                  {facility.address || "—"}
                </td>
                <td className="px-3 py-4 text-[#617780] sm:px-4">
                  {facility.email || "—"}
                </td>
                <td className="px-3 py-4 sm:px-4">
                  <FacilityStatusBadge status={facility.status} />
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-[#617780] sm:px-4">
                  {formatDate(facility.createdAt)}
                </td>
                <td className="px-3 py-4 sm:px-4">
                  <Link
                    href={`/facilities/${encodeURIComponent(facility.id)}`}
                    aria-label={`Xem chi tiết cơ sở ${facility.name}`}
                    title="Xem chi tiết"
                    className="inline-flex size-9 items-center justify-center rounded-lg text-[#397B8C] transition-colors hover:bg-[#E4EDF6] hover:text-[#285766] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#397B8C]"
                  >
                    <Eye aria-hidden="true" size={17} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        ) : null}
      </DataTable>
      {!loading && facilities.length === 0 && (
        <EmptyState
          icon={Hospital}
          title={
            keyword || address
              ? "Không tìm thấy cơ sở y tế phù hợp"
              : "Chưa có cơ sở y tế đang hoạt động"
          }
          description={
            keyword || address
              ? "Thử thay đổi từ khóa hoặc địa chỉ tìm kiếm."
              : "Danh sách hiển thị các cơ sở ACTIVE theo dữ liệu Backend."
          }
        />
      )}
    </>
  );
}
