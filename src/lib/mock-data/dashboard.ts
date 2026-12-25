export type DashboardPeriod = "week" | "month" | "quarter";

export type AppointmentStatus =
  | "completed"
  | "waiting"
  | "upcoming"
  | "cancelled";

export type Appointment = {
  id: string;
  patient: string;
  doctor: string;
  department: string;
  time: string;
  status: AppointmentStatus;
};

export const dashboardPeriods: {
  value: DashboardPeriod;
  label: string;
}[] = [
  { value: "week", label: "7 ngày qua" },
  { value: "month", label: "30 ngày qua" },
  { value: "quarter", label: "Quý này" },
];

export const dashboardStats: Record<
  DashboardPeriod,
  {
    patients: { value: string; change: string; note: string };
    doctors: { value: string; change: string; note: string };
    appointments: { value: string; change: string; note: string };
    waiting: { value: string; change: string; note: string };
  }
> = {
  week: {
    patients: { value: "2.486", change: "+8,2%", note: "so với tuần trước" },
    doctors: { value: "128", change: "+3,1%", note: "so với tuần trước" },
    appointments: { value: "86", change: "+12,5%", note: "so với hôm qua" },
    waiting: { value: "12", change: "-4,3%", note: "so với tuần trước" },
  },
  month: {
    patients: { value: "2.486", change: "+6,8%", note: "so với tháng trước" },
    doctors: { value: "128", change: "+2,4%", note: "so với tháng trước" },
    appointments: { value: "86", change: "+12,5%", note: "so với hôm qua" },
    waiting: { value: "12", change: "-2,1%", note: "so với tháng trước" },
  },
  quarter: {
    patients: { value: "2.486", change: "+11,4%", note: "so với quý trước" },
    doctors: { value: "128", change: "+5,2%", note: "so với quý trước" },
    appointments: { value: "86", change: "+12,5%", note: "so với hôm qua" },
    waiting: { value: "12", change: "-6,7%", note: "so với quý trước" },
  },
};

export const appointmentChartData: Record<
  DashboardPeriod,
  { label: string; booked: number; completed: number }[]
> = {
  week: [
    { label: "T2", booked: 34, completed: 28 },
    { label: "T3", booked: 46, completed: 37 },
    { label: "T4", booked: 39, completed: 31 },
    { label: "T5", booked: 58, completed: 47 },
    { label: "T6", booked: 51, completed: 42 },
    { label: "T7", booked: 68, completed: 54 },
    { label: "CN", booked: 42, completed: 35 },
  ],
  month: [
    { label: "Tuần 1", booked: 138, completed: 116 },
    { label: "Tuần 2", booked: 162, completed: 137 },
    { label: "Tuần 3", booked: 151, completed: 129 },
    { label: "Tuần 4", booked: 186, completed: 158 },
  ],
  quarter: [
    { label: "Tháng 10", booked: 610, completed: 524 },
    { label: "Tháng 11", booked: 724, completed: 631 },
    { label: "Tháng 12", booked: 846, completed: 719 },
  ],
};

export const appointmentStatusData: {
  status: AppointmentStatus;
  label: string;
  value: number;
  color: string;
}[] = [
  { status: "completed", label: "Hoàn thành", value: 68, color: "#6478e8" },
  { status: "waiting", label: "Đang chờ", value: 14, color: "#36b37e" },
  { status: "upcoming", label: "Sắp tới", value: 12, color: "#f4b740" },
  { status: "cancelled", label: "Đã hủy", value: 6, color: "#e76f75" },
];

export const recentAppointments: Appointment[] = [
  {
    id: "QC-2026-0842",
    patient: "Nguyễn Minh Châu",
    doctor: "BS. Trần Hoàng Nam",
    department: "Tim mạch",
    time: "08:30 · 22/12/2026",
    status: "completed",
  },
  {
    id: "QC-2026-0841",
    patient: "Lê Thu Hà",
    doctor: "BS. Phạm Ngọc Lan",
    department: "Nội tổng quát",
    time: "09:00 · 22/12/2026",
    status: "waiting",
  },
  {
    id: "QC-2026-0840",
    patient: "Trần Quốc Bảo",
    doctor: "BS. Nguyễn Đức Long",
    department: "Nhi khoa",
    time: "09:30 · 22/12/2026",
    status: "upcoming",
  },
  {
    id: "QC-2026-0839",
    patient: "Hoàng Yến Nhi",
    doctor: "BS. Vũ Thanh Mai",
    department: "Da liễu",
    time: "10:00 · 22/12/2026",
    status: "completed",
  },
  {
    id: "QC-2026-0838",
    patient: "Đỗ Anh Tuấn",
    doctor: "BS. Trần Hoàng Nam",
    department: "Tim mạch",
    time: "10:30 · 22/12/2026",
    status: "cancelled",
  },
];

export const recentActivities: {
  id: string;
  actor: string;
  action: string;
  target: string;
  time: string;
  kind: "appointment" | "patient" | "doctor" | "payment";
}[] = [
  {
    id: "activity-1",
    actor: "Minh Anh",
    action: "đã tạo lịch hẹn mới cho",
    target: "Nguyễn Minh Châu",
    time: "5 phút trước",
    kind: "appointment",
  },
  {
    id: "activity-2",
    actor: "Thu Trang",
    action: "đã cập nhật hồ sơ bệnh nhân",
    target: "Lê Thu Hà",
    time: "18 phút trước",
    kind: "patient",
  },
  {
    id: "activity-3",
    actor: "Quang Huy",
    action: "đã hoàn tất lịch khám",
    target: "Trần Quốc Bảo",
    time: "32 phút trước",
    kind: "doctor",
  },
  {
    id: "activity-4",
    actor: "Minh Anh",
    action: "đã ghi nhận thanh toán",
    target: "QC-2026-0836",
    time: "1 giờ trước",
    kind: "payment",
  },
];
