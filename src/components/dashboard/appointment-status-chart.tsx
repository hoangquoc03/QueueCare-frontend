import { ChartNoAxesCombined } from "lucide-react";
import type { AppointmentStatus } from "@/lib/mock-data/dashboard";

type AppointmentStatusChartProps = {
  data: {
    status: AppointmentStatus;
    label: string;
    value: number;
    color: string;
  }[];
};

const radius = 48;
const circumference = 2 * Math.PI * radius;

export function AppointmentStatusChart({
  data,
}: AppointmentStatusChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="rounded-2xl border border-white/80 bg-white p-5 shadow-[0_8px_24px_rgba(37,42,58,0.045)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Trạng thái lịch hẹn
          </h2>
          <p className="mt-1 text-xs text-secondary sm:text-sm">
            Phân bố theo trạng thái
          </p>
        </div>
        <span className="flex size-9 items-center justify-center rounded-xl bg-[#f2efff] text-[#8573d8]">
          <ChartNoAxesCombined aria-hidden="true" size={17} />
        </span>
      </div>
      <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:justify-center sm:gap-6 lg:gap-4 xl:gap-7">
        <div className="relative size-36 shrink-0">
          <svg
            role="img"
            aria-label="Biểu đồ phân bố trạng thái lịch hẹn"
            viewBox="0 0 120 120"
            className="size-full -rotate-90"
          >
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="#f0f1f6"
              strokeWidth="13"
            />
            {data.map((item, index) => {
              const segment = (item.value / total) * circumference;
              const accumulated = data
                .slice(0, index)
                .reduce((sum, previous) => sum + previous.value, 0);
              const offset = (accumulated / total) * circumference;
              return (
                <circle
                  key={item.status}
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={item.color}
                  strokeWidth="13"
                  strokeDasharray={`${segment} ${circumference - segment}`}
                  strokeDashoffset={-offset}
                >
                  <title>{`${item.label}: ${item.value}%`}</title>
                </circle>
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-semibold leading-none text-foreground">
              {total}%
            </span>
            <span className="mt-1 text-[11px] text-secondary">tổng lịch hẹn</span>
          </div>
        </div>
        <ul className="grid w-full grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-1 sm:gap-y-2.5">
          {data.map((item) => (
            <li
              key={item.status}
              className="flex min-w-0 items-center justify-between gap-2 text-xs"
            >
              <span className="flex min-w-0 items-center gap-2 text-secondary">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="font-semibold text-foreground">
                {item.value}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
