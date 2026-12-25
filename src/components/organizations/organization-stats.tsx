import { Building2 } from "lucide-react";

export function OrganizationStats({
  totalActive,
  loading,
}: {
  totalActive: number | null;
  loading: boolean;
}) {
  return (
    <section
      aria-label="Thống kê tổ chức"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      <article className="flex items-center gap-3 rounded-2xl border border-[#DCE8E8] bg-white p-4 shadow-[0_8px_24px_rgba(38,59,69,0.05)] sm:p-5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#DDEFEA] text-[#397B8C]">
          <Building2 aria-hidden="true" size={20} strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <p className="text-[22px] font-semibold leading-none text-[#263B45]">
            {loading ? (
              <span className="inline-block h-6 w-12 animate-pulse rounded bg-[#DDEFEA]" />
            ) : (
              totalActive?.toLocaleString("vi-VN") ?? "—"
            )}
          </p>
          <p className="mt-1 text-sm font-medium text-[#263B45]">
            Tổng tổ chức đang hoạt động
          </p>
          <p className="mt-1 text-[11px] text-[#617780]">
            Tổng số ACTIVE từ Backend
          </p>
        </div>
      </article>
    </section>
  );
}
