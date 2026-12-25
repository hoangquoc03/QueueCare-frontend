export type HospitalOperatingHours = {
  weekday: {
    open: string;
    close: string;
  };
  saturday: {
    open: string;
    close: string;
  } | null;
  sunday: null;
};

export type HospitalBookingConfig = {
  operatingHours: HospitalOperatingHours;
  bookedTimes: string[];
};

export const hospitalBookingConfigs: Record<string, HospitalBookingConfig> = {
  "facility-001": {
    operatingHours: {
      weekday: { open: "07:00", close: "16:30" },
      saturday: { open: "07:00", close: "11:30" },
      sunday: null,
    },
    bookedTimes: ["07:15", "07:45", "08:30", "09:10", "13:20", "15:35"],
  },
  "facility-002": {
    operatingHours: {
      weekday: { open: "07:00", close: "17:00" },
      saturday: { open: "07:00", close: "12:00" },
      sunday: null,
    },
    bookedTimes: ["07:30", "08:15", "10:20", "13:45", "16:10"],
  },
  "facility-003": {
    operatingHours: {
      weekday: { open: "07:00", close: "17:00" },
      saturday: { open: "07:00", close: "12:00" },
      sunday: null,
    },
    bookedTimes: ["07:10", "08:05", "11:35", "14:20", "16:40"],
  },
  "facility-004": {
    operatingHours: {
      weekday: { open: "07:00", close: "16:30" },
      saturday: { open: "07:00", close: "11:30" },
      sunday: null,
    },
    bookedTimes: ["07:25", "08:40", "09:30", "14:10", "15:50"],
  },
  "facility-005": {
    operatingHours: {
      weekday: { open: "07:00", close: "17:00" },
      saturday: { open: "07:00", close: "11:30" },
      sunday: null,
    },
    bookedTimes: ["07:20", "08:25", "10:45", "13:15", "16:20"],
  },
  "facility-006": {
    operatingHours: {
      weekday: { open: "07:00", close: "17:00" },
      saturday: { open: "07:00", close: "12:00" },
      sunday: null,
    },
    bookedTimes: ["07:35", "08:50", "10:15", "14:35", "16:45"],
  },
  "facility-007": {
    operatingHours: {
      weekday: { open: "07:00", close: "16:30" },
      saturday: { open: "07:00", close: "11:30" },
      sunday: null,
    },
    bookedTimes: ["07:05", "08:20", "09:40", "13:30", "15:25"],
  },
  "facility-008": {
    operatingHours: {
      weekday: { open: "07:00", close: "17:00" },
      saturday: { open: "07:00", close: "12:00" },
      sunday: null,
    },
    bookedTimes: ["07:40", "09:15", "11:10", "14:45", "16:30"],
  },
  "facility-009": {
    operatingHours: {
      weekday: { open: "07:00", close: "16:30" },
      saturday: { open: "07:00", close: "11:30" },
      sunday: null,
    },
    bookedTimes: ["07:50", "08:35", "10:30", "13:05", "15:55"],
  },
};

export const hospitalHolidays = [
  { date: "2026-12-25", name: "Giáng sinh" },
  { date: "2027-01-01", name: "Tết Dương lịch" },
  { date: "2027-02-10", name: "Ngày lễ minh họa" },
] as const;
