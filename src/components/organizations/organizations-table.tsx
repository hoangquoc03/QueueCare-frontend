import Link from "next/link";
import { Building2, Eye } from "lucide-react";
import type { Organization } from "@/lib/api/organizations-api";

type OrganizationsTableProps = {
  organizations: Organization[];
  page: number;
  pageSize: number;
  loading: boolean;
  keyword: string;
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

function EmptyOrganizationsState({ keyword }: { keyword: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-[#E4EDF6] text-[#397B8C]">
        <Building2 aria-hidden="true" size={21} />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-[#263B45]">
        {keyword
          ? "Không tìm thấy tổ chức phù hợp"
          : "Chưa có tổ chức đang hoạt động"}
      </h3>
      <p className="mt-1 max-w-md text-xs leading-5 text-[#617780]">
        {keyword
          ? "Thử thay đổi từ khóa tìm kiếm."
          : "Danh sách này hiển thị các tổ chức ACTIVE theo dữ liệu Backend."}
      </p>
    </div>
  );
}

export function OrganizationsTable({
  organizations,
  page,
  pageSize,
  loading,
  keyword,
}: OrganizationsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] border-collapse text-left">
        <thead>
          <tr className="border-y border-[#EDF2F2] bg-[#F8FBFB] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#617780]">
            <th scope="col" className="w-16 px-3 py-3.5 sm:px-4">
              STT
            </th>
            <th scope="col" className="min-w-52 px-3 py-3.5 sm:px-4">
              Tên tổ chức
            </th>
            <th scope="col" className="min-w-52 px-3 py-3.5 sm:px-4">
              Email
            </th>
            <th scope="col" className="min-w-40 px-3 py-3.5 sm:px-4">
              Số điện thoại
            </th>
            <th scope="col" className="w-36 px-3 py-3.5 sm:px-4">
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
        ) : organizations.length > 0 ? (
          <tbody className="divide-y divide-[#EDF2F2]">
            {organizations.map((organization, index) => (
              <tr
                key={organization.id}
                className="text-xs transition-colors hover:bg-[#F8FBFB]"
              >
                <td className="px-3 py-4 text-[#617780] sm:px-4">
                  {page * pageSize + index + 1}
                </td>
                <td className="px-3 py-4 sm:px-4">
                  <p className="font-semibold text-[#263B45]">
                    {organization.name}
                  </p>
                  <p
                    className="mt-1 truncate text-[10px] text-[#82949A]"
                    title={organization.id}
                  >
                    {organization.id}
                  </p>
                </td>
                <td className="px-3 py-4 text-[#617780] sm:px-4">
                  {organization.email || "—"}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-[#617780] sm:px-4">
                  {organization.phone || "—"}
                </td>
                <td className="px-3 py-4 sm:px-4">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      organization.status === "ACTIVE"
                        ? "bg-[#eaf7f0] text-[#298c63]"
                        : "bg-[#fff0f1] text-[#d85f66]"
                    }`}
                  >
                    {organization.status === "ACTIVE"
                      ? "Đang hoạt động"
                      : "Ngừng hoạt động"}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-[#617780] sm:px-4">
                  {formatDate(organization.createdAt)}
                </td>
                <td className="px-3 py-4 sm:px-4">
                  <Link
                    href={`/organizations/${encodeURIComponent(organization.id)}`}
                    aria-label={`Xem chi tiết tổ chức ${organization.name}`}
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
      </table>
      {!loading && organizations.length === 0 && (
        <EmptyOrganizationsState keyword={keyword} />
      )}
    </div>
  );
}
