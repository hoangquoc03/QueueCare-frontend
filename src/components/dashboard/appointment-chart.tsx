import { CalendarCheck2 } from "lucide-react";
import type { DashboardPeriod } from "@/lib/mock-data/dashboard";

type AppointmentChartProps = {
  period: DashboardPeriod;
  data: { label: string; booked: number; completed: number }[];
};

const chartWidth = 720;
const chartHeight = 250;
const chartTop = 16;
const chartBottom = 202;
const chartRange = chartBottom - chartTop;
export function AppointmentChart({ period, data }: AppointmentChartProps) {
  const groupWidth = chartWidth / data.length;
  const barWidth = Math.min(20, groupWidth * 0.22);
  const maxValue = Math.max(
    ...data.flatMap((item) => [item.booked, item.completed]),
  );
  const chartMax =
    period === "week"
      ? Math.ceil(maxValue / 25) * 25
      : Math.ceil(maxValue / 100) * 100;
  const gridValues = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    value: Math.round(chartMax * ratio),
    ratio,
  }));

  return (
    <section className="min-w-0 rounded-2xl border border-white/80 bg-white p-5 shadow-[0_8px_24px_rgba(37,42,58,0.045)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Lịch hẹn theo thời gian
          </h2>
          <p className="mt-1 text-xs text-secondary sm:text-sm">
            Số lượt đặt và hoàn thành theo kỳ đã chọn
          </p>
        </div>
        <span className="flex size-9 items-center justify-center rounded-xl bg-[#eef0ff] text-primary">
          <CalendarCheck2 aria-hidden="true" size={17} />
        </span>
      </div>
      <div className="mt-5 flex items-center gap-4 text-xs text-secondary">
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-[3px] bg-primary" />
          Lịch đã đặt
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-[3px] bg-[#c4ccf8]" />
          Đã hoàn thành
        </span>
      </div>
      <div className="mt-3 w-full overflow-hidden">
        <svg
          role="img"
          aria-label={`Biểu đồ lịch hẹn, ${
            period === "week"
              ? "7 ngày qua"
              : period === "month"
                ? "30 ngày qua"
                : "quý này"
          }`}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="none"
          className="h-[210px] w-full sm:h-[230px]"
        >
          {gridValues.map(({ value, ratio }) => {
            const y = chartBottom - ratio * chartRange;
            return (
              <g key={value}>
                <line
                  x1="36"
                  y1={y}
                  x2={chartWidth}
                  y2={y}
                  stroke="#edf0f5"
                  strokeDasharray={value === 0 ? undefined : "3 5"}
                />
                <text
                  x="28"
                  y={y + 4}
                  textAnchor="end"
                  fill="#a3a9b6"
                  fontSize="10"
                >
                  {value}
                </text>
              </g>
            );
          })}
          {data.map((item, index) => {
            const center = 36 + (index + 0.5) * ((chartWidth - 36) / data.length);
            const bookedHeight = (item.booked / chartMax) * chartRange;
            const completedHeight = (item.completed / chartMax) * chartRange;

            return (
              <g key={item.label}>
                <rect
                  x={center - barWidth - 2}
                  y={chartBottom - bookedHeight}
                  width={barWidth}
                  height={bookedHeight}
                  rx="5"
                  fill="#6478e8"
                >
                  <title>{`${item.label}: ${item.booked} lịch đã đặt`}</title>
                </rect>
                <rect
                  x={center + 2}
                  y={chartBottom - completedHeight}
                  width={barWidth}
                  height={completedHeight}
                  rx="5"
                  fill="#c4ccf8"
                >
                  <title>{`${item.label}: ${item.completed} lịch hoàn thành`}</title>
                </rect>
                <text
                  x={center}
                  y="229"
                  textAnchor="middle"
                  fill="#9299a8"
                  fontSize="11"
                >
                  {item.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
