import {
  Banknote,
  CalendarPlus,
  CircleUserRound,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

type ActivityKind = "appointment" | "patient" | "doctor" | "payment";

type RecentActivitiesProps = {
  activities: {
    id: string;
    actor: string;
    action: string;
    target: string;
    time: string;
    kind: ActivityKind;
  }[];
};

const activityIcons: Record<ActivityKind, LucideIcon> = {
  appointment: CalendarPlus,
  patient: CircleUserRound,
  doctor: Stethoscope,
  payment: Banknote,
};

const activityStyles: Record<ActivityKind, string> = {
  appointment: "bg-[#eef0ff] text-primary",
  patient: "bg-[#eaf7f0] text-[#36a978]",
  doctor: "bg-[#fff6e5] text-[#d99b25]",
  payment: "bg-[#f2efff] text-[#8573d8]",
};

export function RecentActivities({ activities }: RecentActivitiesProps) {
  return (
    <section className="rounded-2xl border border-white/80 bg-white p-5 shadow-[0_8px_24px_rgba(37,42,58,0.045)] sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-foreground">
          Hoạt động gần đây
        </h2>
        <p className="mt-1 text-xs text-secondary sm:text-sm">
          Cập nhật mới nhất trong hệ thống
        </p>
      </div>
      <ul className="mt-5 divide-y divide-[#f1f2f6]">
        {activities.map((activity) => {
          const Icon = activityIcons[activity.kind];

          return (
            <li key={activity.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${activityStyles[activity.kind]}`}
              >
                <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs leading-5 text-secondary">
                  <span className="font-semibold text-foreground">
                    {activity.actor}
                  </span>{" "}
                  {activity.action}{" "}
                  <span className="font-medium text-foreground">
                    {activity.target}
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-[#a3a9b6]">
                  {activity.time}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
