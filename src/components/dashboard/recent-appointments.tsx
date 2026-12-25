"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import type {
  Appointment,
  AppointmentStatus,
} from "@/lib/mock-data/dashboard";

type RecentAppointmentsProps = {
  appointments: Appointment[];
  onViewAppointment: (appointment: Appointment) => void;
};

const statusLabels: Record<AppointmentStatus, string> = {
  completed: "Hoàn thành",
  waiting: "Đang chờ",
  upcoming: "Sắp tới",
  cancelled: "Đã hủy",
};

const statusStyles: Record<AppointmentStatus, string> = {
  completed: "bg-[#eaf7f0] text-[#299d6d]",
  waiting: "bg-[#eef0ff] text-[#596bd0]",
  upcoming: "bg-[#fff6e5] text-[#b77d12]",
  cancelled: "bg-[#fff0f1] text-[#d85f66]",
};

export function RecentAppointments({
  appointments,
  onViewAppointment,
}: RecentAppointmentsProps) {
  const [query, setQuery] = useState("");
  const filteredAppointments = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("vi");
    if (!normalizedQuery) {
      return appointments;
    }

    return appointments.filter((appointment) =>
      [
        appointment.id,
        appointment.patient,
        appointment.doctor,
        appointment.department,
        statusLabels[appointment.status],
      ].some((value) => value.toLocaleLowerCase("vi").includes(normalizedQuery)),
    );
  }, [appointments, query]);

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-white/80 bg-white shadow-[0_8px_24px_rgba(37,42,58,0.045)]">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Lịch hẹn gần đây
          </h2>
          <p className="mt-1 text-xs text-secondary sm:text-sm">
            Theo dõi các lịch hẹn mới nhất
          </p>
        </div>
        <label className="relative flex h-9 w-full items-center sm:w-[240px]">
          <Search
            aria-hidden="true"
            size={16}
            className="pointer-events-none absolute left-3 text-secondary"
          />
          <input
            type="search"
            aria-label="Tìm lịch hẹn"
            placeholder="Tìm bệnh nhân, bác sĩ..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-full w-full rounded-lg border border-[#eaecf2] bg-[#fafbfc] pl-9 pr-3 text-xs text-foreground outline-none transition focus:border-[#aeb9f5] focus:bg-white focus:ring-2 focus:ring-[#6478e8]/10"
          />
        </label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="border-y border-[#f0f1f5] bg-[#fafbfc] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9299a8]">
              <th className="px-6 py-3">Mã lịch hẹn</th>
              <th className="px-4 py-3">Bệnh nhân</th>
              <th className="px-4 py-3">Bác sĩ</th>
              <th className="px-4 py-3">Khoa</th>
              <th className="px-4 py-3">Thời gian</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Chi tiết</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f2f6]">
            {filteredAppointments.map((appointment) => (
              <tr
                key={appointment.id}
                className="text-xs transition-colors hover:bg-[#fbfbfe]"
              >
                <td className="px-6 py-4 font-medium text-primary">
                  {appointment.id}
                </td>
                <td className="px-4 py-4 font-medium text-foreground">
                  {appointment.patient}
                </td>
                <td className="px-4 py-4 text-secondary">
                  {appointment.doctor}
                </td>
                <td className="px-4 py-4 text-secondary">
                  {appointment.department}
                </td>
                <td className="px-4 py-4 text-secondary">{appointment.time}</td>
                <td className="px-4 py-4">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyles[appointment.status]}`}
                  >
                    {statusLabels[appointment.status]}
                  </span>
                </td>
                <td className="px-4 py-4 text-right">
                  <button
                    type="button"
                    aria-label={`Xem lịch hẹn ${appointment.id}`}
                    onClick={() => onViewAppointment(appointment)}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-[#eef0ff] hover:text-primary"
                  >
                    <ArrowRight aria-hidden="true" size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {filteredAppointments.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-[#f3f5f9] text-secondary">
                    <X aria-hidden="true" size={18} />
                  </div>
                  <p className="mt-3 text-sm font-medium text-foreground">
                    Không tìm thấy lịch hẹn
                  </p>
                  <p className="mt-1 text-xs text-secondary">
                    Thử tìm bằng tên bệnh nhân, bác sĩ hoặc mã lịch hẹn.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-[#f0f1f5] px-5 py-3 text-xs text-secondary sm:px-6">
        <span>
          Hiển thị {filteredAppointments.length} / {appointments.length} lịch hẹn
        </span>
        <span className="text-[11px]">Dữ liệu minh họa</span>
      </div>
    </section>
  );
}
