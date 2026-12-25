import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

type StatCardProps = {
  title: string;
  value: string;
  change: string;
  note: string;
  icon: LucideIcon;
  tone: "blue" | "green" | "amber" | "rose";
  trend?: "up" | "down";
};

const iconStyles = {
  blue: "bg-[#eef0ff] text-[#6478e8]",
  green: "bg-[#eaf7f0] text-[#36a978]",
  amber: "bg-[#fff6e5] text-[#d99b25]",
  rose: "bg-[#fff0f1] text-[#e76f75]",
};

export function StatCard({
  title,
  value,
  change,
  note,
  icon: Icon,
  tone,
  trend = "up",
}: StatCardProps) {
  const TrendIcon = trend === "up" ? ArrowUpRight : ArrowDownRight;
  const favorable = title === "Bệnh nhân đang chờ" ? trend === "down" : trend === "up";

  return (
    <article className="rounded-2xl border border-white/80 bg-white p-4 shadow-[0_8px_24px_rgba(37,42,58,0.045)] transition-shadow hover:shadow-[0_12px_30px_rgba(37,42,58,0.075)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="min-h-10 text-sm font-medium leading-5 text-secondary">
            {title}
          </p>
          <p className="mt-3 text-[26px] font-semibold leading-none tracking-tight text-foreground sm:text-[30px]">
            {value}
          </p>
        </div>
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconStyles[tone]}`}
        >
          <Icon aria-hidden="true" size={19} strokeWidth={1.9} />
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs">
        <span
          className={`inline-flex items-center gap-0.5 font-semibold ${
            favorable ? "text-[#299d6d]" : "text-[#e76f75]"
          }`}
        >
          <TrendIcon aria-hidden="true" size={14} />
          {change}
        </span>
        <span className="text-secondary">{note}</span>
      </div>
    </article>
  );
}
