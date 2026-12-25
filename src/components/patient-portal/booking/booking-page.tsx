"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  ShieldCheck,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";
import { mockHospitals, type MockHospital } from "@/lib/mock-data/hospitals";
import {
  hospitalBookingConfigs,
  hospitalHolidays,
} from "@/lib/mock-data/hospital-booking";
import { generateFiveMinuteSlots } from "@/lib/booking-utils";

type SlotStatus = "AVAILABLE" | "SELECTED" | "BOOKED" | "UNAVAILABLE" | "PAST";

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfWeek(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  const day = result.getDay();
  result.setDate(result.getDate() - (day === 0 ? 6 : day - 1));
  return result;
}

function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

function formatSelectedDate(date: Date) {
  return date.toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function BookingPage() {
  const [hospital, setHospital] = useState<MockHospital | null>(null);
  const [ready, setReady] = useState(false);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [showPatientForm, setShowPatientForm] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      const stored = sessionStorage.getItem("queuecare-selected-hospital");
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as { hospitalId?: string };
          const match = mockHospitals.find(
            (item) => item.id === parsed.hospitalId,
          );
          if (match) setHospital(match);
        } catch {
          sessionStorage.removeItem("queuecare-selected-hospital");
        }
      }
      setReady(true);
    });
  }, []);

  const today = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);

  useEffect(() => {
    if (!hospital || selectedDate) return;

    queueMicrotask(() => {
      for (let offset = 0; offset < 14; offset += 1) {
        const candidate = addDays(today, offset);
        const holiday = hospitalHolidays.find(
          (item) => item.date === dateKey(candidate),
        );
        if (
          candidate.getDay() !== 0 &&
          !holiday &&
          candidate >= today
        ) {
          setSelectedDate(candidate);
          setWeekStart(startOfWeek(candidate));
          break;
        }
      }
    });
  }, [hospital, selectedDate, today]);

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );

  if (!ready) {
    return (
      <div className="px-4 py-10 sm:px-7 lg:px-10">
        <div className="patient-soft-raised h-48 animate-pulse rounded-[24px]" />
      </div>
    );
  }

  if (!hospital) {
    return (
      <div className="px-4 py-10 sm:px-7 lg:px-10">
        <section className="patient-soft-raised rounded-[24px] px-5 py-10 text-center sm:px-8">
          <span className="patient-soft-inset mx-auto flex size-12 items-center justify-center rounded-full text-[var(--patient-primary)]">
            <CalendarDays aria-hidden="true" size={20} />
          </span>
          <h1 className="mt-4 text-xl font-semibold text-[var(--patient-deep-teal)]">
            Vui lòng chọn bệnh viện trước
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#617780]">
            Hãy chọn cơ sở y tế để xem lịch khám và khung giờ phù hợp.
          </p>
          <Link
            href="/patient-portal/hospitals"
            className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-[#397B8C] px-5 text-xs font-semibold text-white shadow-[4px_4px_10px_rgba(57,123,140,0.16)] transition hover:bg-[#2F6878]"
          >
            Chọn bệnh viện
          </Link>
        </section>
      </div>
    );
  }

  const config =
    hospitalBookingConfigs[hospital.id] ?? hospitalBookingConfigs["facility-001"];
  const holiday = selectedDate
    ? hospitalHolidays.find((item) => item.date === dateKey(selectedDate))
    : undefined;
  const isSunday = selectedDate?.getDay() === 0;
  const slots = selectedDate
    ? generateFiveMinuteSlots(config.operatingHours, selectedDate)
    : [];

  function chooseDate(date: Date) {
    const isPast = date < today;
    const isSundayDate = date.getDay() === 0;
    const holidayDate = hospitalHolidays.find(
      (item) => item.date === dateKey(date),
    );
    if (isPast || isSundayDate || holidayDate) return;
    setSelectedDate(date);
    setSelectedTime(null);
  }

  function getSlotStatus(time: string): SlotStatus {
    if (isSunday || holiday) return "UNAVAILABLE";
    if (time === selectedTime) return "SELECTED";
    if (selectedDate) {
      const now = new Date();
      const [hours, minutes] = time.split(":").map(Number);
      const slotDate = new Date(selectedDate);
      slotDate.setHours(hours, minutes, 0, 0);
      if (slotDate <= now) return "PAST";
    }
    if (config.bookedTimes.includes(time)) return "BOOKED";
    return "AVAILABLE";
  }

  const currentWeekStart = startOfWeek(today);
  const canGoPrevious = weekStart > currentWeekStart;

  return (
    <div className="px-4 pb-8 pt-6 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10">
      <section className="rounded-[24px] border border-[var(--patient-border)] bg-white px-4 py-4 shadow-[5px_5px_14px_rgba(164,183,187,0.16),-5px_-5px_14px_rgba(255,255,255,0.88)] sm:px-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-[16px] bg-[var(--patient-soft-blue)] sm:size-20">
              <Image
                src={hospital.image}
                alt={`Ảnh minh họa ${hospital.name}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--patient-primary)]">
                CƠ SỞ ĐÃ CHỌN
              </p>
              <h1 className="mt-1 text-base font-semibold text-[var(--patient-deep-teal)] sm:text-lg">
                {hospital.name}
              </h1>
              <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-[#617780]">
                <MapPin aria-hidden="true" size={13} className="mt-0.5 shrink-0 text-[var(--patient-primary)]" />
                {hospital.address}, {hospital.district}, {hospital.province}
              </p>
            </div>
          </div>
          <Link
            href="/patient-portal/hospitals"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full border border-[var(--patient-border)] bg-[var(--patient-soft-blue)] px-4 text-xs font-semibold text-[var(--patient-deep-teal)] transition hover:bg-white"
          >
            Đổi bệnh viện
          </Link>
        </div>
      </section>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_290px] xl:grid-cols-[minmax(0,1fr)_320px]">
        <main className="min-w-0">
          <section className="patient-soft-raised rounded-[24px] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--patient-primary)]">
                  BƯỚC 1 · CHỌN NGÀY
                </p>
                <h2 className="mt-1 text-lg font-semibold text-[var(--patient-deep-teal)]">
                  Chọn ngày khám
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!canGoPrevious}
                  onClick={() => setWeekStart(addDays(weekStart, -7))}
                  aria-label="Tuần trước"
                  className="patient-soft-raised-sm flex size-9 items-center justify-center rounded-full text-[var(--patient-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft aria-hidden="true" size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => setWeekStart(addDays(weekStart, 7))}
                  aria-label="Tuần sau"
                  className="patient-soft-raised-sm flex size-9 items-center justify-center rounded-full text-[var(--patient-primary)]"
                >
                  <ChevronRight aria-hidden="true" size={17} />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
              {weekDays.map((date) => {
                const key = dateKey(date);
                const dayHoliday = hospitalHolidays.find((item) => item.date === key);
                const sunday = date.getDay() === 0;
                const past = date < today;
                const disabled = past || sunday || Boolean(dayHoliday);
                const selected = selectedDate && dateKey(selectedDate) === key;
                const current = dateKey(today) === key;
                const weekdayLabel = date.toLocaleDateString("vi-VN", { weekday: "short" }).replace(".", "");

                return (
                  <button
                    type="button"
                    key={key}
                    disabled={disabled}
                    onClick={() => chooseDate(date)}
                    className={`relative flex min-h-[78px] flex-col items-center justify-center rounded-[14px] border px-1 py-2 text-center transition sm:min-h-[88px] sm:rounded-[16px] ${
                      selected
                        ? "border-[var(--patient-primary)] bg-[#397B8C] text-white shadow-[4px_4px_10px_rgba(57,123,140,0.18)]"
                        : disabled
                          ? "border-[var(--patient-border)] bg-[var(--patient-background)] text-[#94A1A5]"
                          : "border-[var(--patient-border)] bg-white text-[#405B65] hover:border-[var(--patient-primary)]/40 hover:bg-[var(--patient-mint)]"
                    }`}
                  >
                    {current && (
                      <span className={`absolute -top-1 rounded-full px-1.5 py-0.5 text-[7px] font-semibold ${selected ? "bg-white text-[var(--patient-primary)]" : "bg-[var(--patient-mint)] text-[var(--patient-deep-teal)]"}`}>
                        HÔM NAY
                      </span>
                    )}
                    <span className="text-[9px] font-semibold sm:text-[10px]">{weekdayLabel}</span>
                    <span className="mt-1 text-base font-bold sm:text-lg">{date.getDate()}</span>
                    <span className="mt-0.5 text-[8px] sm:text-[9px]">{date.toLocaleDateString("vi-VN", { month: "short" }).replace(".", "")}</span>
                    {(sunday || dayHoliday) && (
                      <span className="mt-1 hidden text-[8px] text-[#617780] sm:block">
                        {dayHoliday ? "Nghỉ lễ" : "Nghỉ"}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {selectedDate && (isSunday || holiday) ? (
            <section className="patient-soft-raised mt-5 rounded-[24px] px-5 py-8 text-center">
              <span className="patient-soft-inset mx-auto flex size-12 items-center justify-center rounded-full text-[var(--patient-warning)]">
                <ShieldCheck aria-hidden="true" size={20} />
              </span>
              <h2 className="mt-3 text-base font-semibold text-[var(--patient-deep-teal)]">
                {holiday ? "Ngày lễ không khám bệnh" : "Chủ nhật không khám bệnh"}
              </h2>
              <p className="mt-1 text-xs leading-5 text-[#617780]">
                {holiday ? `${holiday.name}. ` : ""}Chỉ tiếp nhận cấp cứu.
              </p>
            </section>
          ) : (
            <section className="patient-soft-raised mt-5 rounded-[24px] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--patient-primary)]">
                    BƯỚC 2 · CHỌN GIỜ
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-[var(--patient-deep-teal)]">
                    Khung giờ khám
                  </h2>
                </div>
                {selectedDate && (
                  <span className="rounded-full bg-[var(--patient-mint)] px-3 py-1.5 text-[10px] font-medium text-[var(--patient-deep-teal)]">
                    {formatSelectedDate(selectedDate)}
                  </span>
                )}
              </div>

              {(["morning", "afternoon"] as const).map((period) => {
                const periodSlots = slots.filter((slot) => slot.period === period);
                if (periodSlots.length === 0) return null;
                return (
                  <div key={period} className="mt-5">
                    <p className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-[#405B65]">
                      <Stethoscope aria-hidden="true" size={15} className="text-[var(--patient-primary)]" />
                      {period === "morning" ? "Buổi sáng" : "Buổi chiều"}
                    </p>
                    <div className="grid max-h-[230px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                      {periodSlots.map((slot) => {
                        const status = getSlotStatus(slot.time);
                        const disabled = status !== "AVAILABLE" && status !== "SELECTED";
                        return (
                          <button
                            type="button"
                            key={slot.time}
                            disabled={disabled}
                            onClick={() => setSelectedTime(slot.time)}
                            title={
                              status === "BOOKED"
                                ? "Đã có người đặt"
                                : status === "PAST"
                                  ? "Thời gian đã qua"
                                  : undefined
                            }
                            className={`h-10 rounded-[12px] border text-xs font-semibold transition ${
                              status === "SELECTED"
                                ? "border-[#397B8C] bg-[#397B8C] text-white shadow-[3px_3px_8px_rgba(57,123,140,0.16)]"
                                : status === "AVAILABLE"
                                  ? "border-[var(--patient-border)] bg-white text-[#405B65] hover:border-[var(--patient-primary)] hover:text-[var(--patient-primary)]"
                                  : "cursor-not-allowed border-[var(--patient-border)] bg-[var(--patient-background)] text-[#98A4A8]"
                            }`}
                          >
                            {slot.time}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <div className="mt-4 flex flex-wrap gap-3 text-[9px] text-[#617780]">
                <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-white ring-1 ring-[var(--patient-border)]" />Còn trống</span>
                <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#397B8C]" />Đang chọn</span>
                <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#C8D0D2]" />Đã đặt / không khả dụng</span>
              </div>
            </section>
          )}
        </main>

        <aside className="h-fit lg:sticky lg:top-6">
          <section className="patient-soft-raised rounded-[24px] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--patient-primary)]">
              TÓM TẮT ĐẶT LỊCH
            </p>
            <h2 className="mt-1.5 text-lg font-semibold text-[var(--patient-deep-teal)]">
              Lịch khám của bạn
            </h2>

            <div className="mt-4 space-y-3">
              <div className="rounded-[16px] border border-[var(--patient-border)] bg-[var(--patient-soft-blue)]/45 p-3">
                <p className="text-[9px] font-semibold text-[#405B65]">BỆNH VIỆN</p>
                <p className="mt-1 text-xs font-semibold leading-5 text-[var(--patient-deep-teal)]">{hospital.name}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-[16px] border border-[var(--patient-border)] bg-white p-3">
                  <CalendarDays aria-hidden="true" size={14} className="text-[var(--patient-primary)]" />
                  <p className="mt-2 text-[9px] font-semibold text-[#405B65]">NGÀY KHÁM</p>
                  <p className="mt-1 text-xs font-semibold text-[#617780]">
                    {selectedDate ? selectedDate.toLocaleDateString("vi-VN") : "Chưa chọn"}
                  </p>
                </div>
                <div className="rounded-[16px] border border-[var(--patient-border)] bg-white p-3">
                  <Clock3 aria-hidden="true" size={14} className="text-[var(--patient-primary)]" />
                  <p className="mt-2 text-[9px] font-semibold text-[#405B65]">KHUNG GIỜ</p>
                  <p className="mt-1 text-xs font-semibold text-[#617780]">
                    {selectedTime ?? "Chưa chọn"}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!selectedDate || !selectedTime || Boolean(isSunday || holiday)}
              onClick={() => setShowPatientForm(true)}
              className="mt-5 h-11 w-full rounded-full bg-[#397B8C] text-xs font-semibold text-white shadow-[4px_4px_10px_rgba(57,123,140,0.16)] transition hover:bg-[#2F6878] disabled:cursor-not-allowed disabled:bg-[#D2DADC] disabled:text-[#7F8F94] disabled:shadow-none"
            >
              Tiếp tục
            </button>
            <p className="mt-3 text-center text-[9px] leading-4 text-[#617780]">
              Giao diện demo · chưa tạo lịch hẹn thật
            </p>
          </section>
        </aside>
      </div>

      {showPatientForm && selectedDate && selectedTime && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[var(--patient-deep-teal)]/20 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="demo-confirm-title" className="max-h-[92vh] w-full overflow-y-auto rounded-t-[24px] bg-white p-5 shadow-[12px_12px_36px_rgba(99,126,133,0.18)] sm:max-w-[520px] sm:rounded-[24px]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--patient-primary)]">XÁC NHẬN MINH HỌA</p>
                <h2 id="demo-confirm-title" className="mt-1 text-lg font-semibold text-[var(--patient-deep-teal)]">Thông tin bệnh nhân</h2>
              </div>
              <button type="button" aria-label="Đóng" onClick={() => setShowPatientForm(false)} className="patient-soft-raised-sm flex size-9 items-center justify-center rounded-full text-[var(--patient-primary)]">
                <X aria-hidden="true" size={17} />
              </button>
            </div>
            <p className="mt-3 text-xs leading-5 text-[#617780]">
              Đây là bước xác nhận giao diện demo. Không lưu hoặc gửi dữ liệu lên hệ thống.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-[11px] font-semibold text-[#405B65]">
                Họ và tên
                <input className="patient-soft-inset mt-1.5 h-11 w-full rounded-full px-4 text-xs font-normal text-[#617780] outline-none placeholder:text-[#82949A] focus:ring-2 focus:ring-[var(--patient-primary)]/15" placeholder="Nhập họ và tên" />
              </label>
              <label className="text-[11px] font-semibold text-[#405B65]">
                Số điện thoại
                <input className="patient-soft-inset mt-1.5 h-11 w-full rounded-full px-4 text-xs font-normal text-[#617780] outline-none placeholder:text-[#82949A] focus:ring-2 focus:ring-[var(--patient-primary)]/15" placeholder="Nhập số điện thoại" />
              </label>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-[16px] bg-[var(--patient-mint)] p-3">
              <UserRound aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-[var(--patient-primary)]" />
              <p className="text-xs leading-5 text-[#617780]">
                {formatSelectedDate(selectedDate)} · {selectedTime} · {hospital.name}
              </p>
            </div>
            <button type="button" onClick={() => setShowPatientForm(false)} className="mt-5 h-11 w-full rounded-full bg-[#397B8C] text-xs font-semibold text-white transition hover:bg-[#2F6878]">
              Hoàn tất bước minh họa
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
