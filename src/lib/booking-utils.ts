import type { HospitalOperatingHours } from "@/lib/mock-data/hospital-booking";

export type BookingSlot = {
  time: string;
  period: "morning" | "afternoon";
};

function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function minutesToTime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(remainingMinutes).padStart(2, "0")}`;
}

export function generateFiveMinuteSlots(
  hours: HospitalOperatingHours,
  date: Date,
) {
  if (date.getDay() === 0) {
    return [];
  }

  const session =
    date.getDay() === 6 ? hours.saturday : hours.weekday;

  if (!session) {
    return [];
  }

  const openMinutes = timeToMinutes(session.open);
  const closeMinutes = timeToMinutes(session.close);
  const slots: BookingSlot[] = [];

  for (
    let minutes = openMinutes;
    minutes < closeMinutes;
    minutes += 5
  ) {
    slots.push({
      time: minutesToTime(minutes),
      period: minutes >= 12 * 60 ? "afternoon" : "morning",
    });
  }

  return slots;
}
