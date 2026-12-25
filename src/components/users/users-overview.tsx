import {
  ShieldCheck,
  UserCheck,
  UserRound,
  UserRoundX,
  type LucideIcon,
} from "lucide-react";
import type { ManagedUser } from "@/lib/mock-data/users";

type UsersOverviewProps = {
  users: ManagedUser[];
};

type OverviewItem = {
  label: string;
  value: number;
  description: string;
  icon: LucideIcon;
  iconStyle: string;
};

export function UsersOverview({ users }: UsersOverviewProps) {
  const stats: OverviewItem[] = [
    {
      label: "Tổng người dùng",
      value: users.length,
      description: "Tài khoản trong danh sách",
      icon: UserRound,
      iconStyle: "bg-[#eef0ff] text-[#6478e8]",
    },
    {
      label: "Đang hoạt động",
      value: users.filter((user) => user.status === "ACTIVE").length,
      description: "Tài khoản đang hoạt động",
      icon: UserCheck,
      iconStyle: "bg-[#eaf7f0] text-[#299d6d]",
    },
    {
      label: "Ngừng hoạt động",
      value: users.filter((user) => user.status === "INACTIVE").length,
      description: "Tài khoản đang tạm ngưng",
      icon: UserRoundX,
      iconStyle: "bg-[#fff0f1] text-[#d85f66]",
    },
    {
      label: "Quản trị viên",
      value: users.filter((user) => user.role === "ROLE_ADMIN").length,
      description: "Tài khoản có vai trò quản trị",
      icon: ShieldCheck,
      iconStyle: "bg-[#f2efff] text-[#8573d8]",
    },
  ];

  return (
    <section
      aria-label="Thống kê người dùng"
      className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <article
            key={stat.label}
            className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white p-4 shadow-[0_8px_24px_rgba(37,42,58,0.045)] sm:p-5"
          >
            <span
              className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${stat.iconStyle}`}
            >
              <Icon aria-hidden="true" size={20} strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <p className="text-[22px] font-semibold leading-none text-foreground">
                {stat.value}
              </p>
              <p className="mt-1 truncate text-sm font-medium text-foreground">
                {stat.label}
              </p>
              <p className="mt-1 truncate text-[11px] text-secondary">
                {stat.description}
              </p>
            </div>
          </article>
        );
      })}
    </section>
  );
}
