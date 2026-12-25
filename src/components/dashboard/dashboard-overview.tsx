"use client";

import { useState } from "react";
import {
  Activity,
  CalendarDays,
  Stethoscope,
  UsersRound,
  X,
} from "lucide-react";
import { AppointmentChart } from "@/components/dashboard/appointment-chart";
import { AppointmentStatusChart } from "@/components/dashboard/appointment-status-chart";
import { DashboardWelcome } from "@/components/dashboard/dashboard-welcome";
import { RecentActivities } from "@/components/dashboard/recent-activities";
import { RecentAppointments } from "@/components/dashboard/recent-appointments";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  appointmentChartData,
  appointmentStatusData,
  dashboardStats,
  recentActivities,
  recentAppointments,
  type Appointment,
  type AppointmentStatus,
  type DashboardPeriod,
} from "@/lib/mock-data/dashboard";

const statDefinitions = [
  {
    key: "patients",
    title: "Tổng bệnh nhân",
    icon: UsersRound,
    tone: "blue",
  },
  {
    key: "doctors",
    title: "Tổng bác sĩ",
    icon: Stethoscope,
    tone: "green",
  },
  {
    key: "appointments",
    title: "Lịch hẹn hôm nay",
    icon: CalendarDays,
    tone: "amber",
  },
  {
    key: "waiting",
    title: "Bệnh nhân đang chờ",
    icon: Activity,
    tone: "rose",
  },
] as const;

const statusLabels: Record<AppointmentStatus, string> = {
  completed: "Hoàn thành",
  waiting: "Đang chờ",
  upcoming: "Sắp tới",
  cancelled: "Đã hủy",
};

export function DashboardOverview() {
  const [period, setPeriod] = useState<DashboardPeriod>("week");
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const stats = dashboardStats[period];

  return (
    <div className="space-y-6 pb-8">
      <DashboardWelcome period={period} onPeriodChange={setPeriod} />

      <p className="-mt-3 text-[11px] text-secondary">
        Số liệu minh họa phục vụ trình diễn giao diện, không đại diện cho dữ liệu
        bệnh viện thực tế.
      </p>

      <section
        aria-label="Chỉ số tổng quan"
        className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 xl:grid-cols-4"
      >
        {statDefinitions.map((definition) => {
          const stat = stats[definition.key];
          return (
            <StatCard
              key={definition.key}
              title={definition.title}
              value={stat.value}
              change={stat.change}
              note={stat.note}
              icon={definition.icon}
              tone={definition.tone}
              trend={definition.key === "waiting" ? "down" : "up"}
            />
          );
        })}
      </section>

      <section
        aria-label="Biểu đồ lịch hẹn"
        className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]"
      >
        <AppointmentChart period={period} data={appointmentChartData[period]} />
        <AppointmentStatusChart data={appointmentStatusData} />
      </section>

      <section
        aria-label="Hoạt động gần đây"
        className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(0,1.8fr)_minmax(320px,0.9fr)]"
      >
        <RecentAppointments
          appointments={recentAppointments}
          onViewAppointment={setSelectedAppointment}
        />
        <RecentActivities activities={recentActivities} />
      </section>

      {selectedAppointment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#252a3a]/35 p-4"
          onClick={() => setSelectedAppointment(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="appointment-detail-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-[0_20px_60px_rgba(37,42,58,0.2)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-primary">
                  {selectedAppointment.id}
                </p>
                <h2
                  id="appointment-detail-title"
                  className="mt-1 text-lg font-semibold text-foreground"
                >
                  Chi tiết lịch hẹn
                </h2>
              </div>
              <button
                type="button"
                aria-label="Đóng chi tiết lịch hẹn"
                onClick={() => setSelectedAppointment(null)}
                className="flex size-9 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-[#f3f5f9] hover:text-foreground"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-secondary">Bệnh nhân</dt>
                <dd className="text-right font-medium text-foreground">
                  {selectedAppointment.patient}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-secondary">Bác sĩ</dt>
                <dd className="text-right font-medium text-foreground">
                  {selectedAppointment.doctor}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-secondary">Khoa</dt>
                <dd className="text-right font-medium text-foreground">
                  {selectedAppointment.department}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-secondary">Thời gian</dt>
                <dd className="text-right font-medium text-foreground">
                  {selectedAppointment.time}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-secondary">Trạng thái</dt>
                <dd className="text-right font-medium text-foreground">
                  {statusLabels[selectedAppointment.status]}
                </dd>
              </div>
            </dl>
            <p className="mt-5 rounded-xl bg-[#f7f8fc] px-3 py-2.5 text-xs leading-5 text-secondary">
              Thông tin này là dữ liệu minh họa giao diện.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
