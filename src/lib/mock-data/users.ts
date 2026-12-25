export type UserRole = "ROLE_USER" | "ROLE_ADMIN";
export type UserScope = "SYSTEM" | "ORGANIZATION" | "FACILITY";
export type UserStatus = "ACTIVE" | "INACTIVE";

export type ManagedUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  scope: UserScope;
  status: UserStatus;
  organization?: string;
  facility?: string;
  createdAt: string;
  lastActive: string;
};

export type UserFormValues = Omit<
  ManagedUser,
  "id" | "createdAt" | "lastActive"
>;

export const organizations = [
  "Hệ thống Y tế An Tâm",
  "Tập đoàn Y tế Minh Tâm",
  "Bệnh viện Đa khoa Hòa Bình",
];

export const facilities = [
  "Bệnh viện Trung tâm",
  "Phòng khám Cầu Giấy",
  "Bệnh viện Quốc tế An Tâm",
  "Phòng khám Quận 7",
];

export const mockUsers: ManagedUser[] = [
  {
    id: "USR-1001",
    name: "Nguyễn Minh Anh",
    email: "minhanh.nguyen@queuecare.demo",
    phone: "0901 234 567",
    role: "ROLE_ADMIN",
    scope: "SYSTEM",
    status: "ACTIVE",
    createdAt: "2025-02-14",
    lastActive: "Đang hoạt động",
  },
  {
    id: "USR-1002",
    name: "Trần Hoàng Nam",
    email: "nam.tran@antam.demo",
    phone: "0912 345 678",
    role: "ROLE_ADMIN",
    scope: "ORGANIZATION",
    status: "ACTIVE",
    organization: "Hệ thống Y tế An Tâm",
    createdAt: "2025-03-02",
    lastActive: "12 phút trước",
  },
  {
    id: "USR-1003",
    name: "Phạm Ngọc Lan",
    email: "lan.pham@antam.demo",
    phone: "0934 567 890",
    role: "ROLE_USER",
    scope: "FACILITY",
    status: "ACTIVE",
    organization: "Hệ thống Y tế An Tâm",
    facility: "Bệnh viện Trung tâm",
    createdAt: "2025-03-18",
    lastActive: "35 phút trước",
  },
  {
    id: "USR-1004",
    name: "Lê Quốc Bảo",
    email: "bao.le@minhtam.demo",
    phone: "0987 123 456",
    role: "ROLE_USER",
    scope: "ORGANIZATION",
    status: "INACTIVE",
    organization: "Tập đoàn Y tế Minh Tâm",
    createdAt: "2025-04-06",
    lastActive: "12 ngày trước",
  },
  {
    id: "USR-1005",
    name: "Vũ Thanh Mai",
    email: "mai.vu@queuecare.demo",
    phone: "0908 765 432",
    role: "ROLE_ADMIN",
    scope: "SYSTEM",
    status: "ACTIVE",
    createdAt: "2025-04-21",
    lastActive: "1 giờ trước",
  },
  {
    id: "USR-1006",
    name: "Đỗ Thu Trang",
    email: "trang.do@hoabinh.demo",
    phone: "0971 234 567",
    role: "ROLE_USER",
    scope: "FACILITY",
    status: "ACTIVE",
    organization: "Bệnh viện Đa khoa Hòa Bình",
    facility: "Phòng khám Cầu Giấy",
    createdAt: "2025-05-10",
    lastActive: "2 giờ trước",
  },
  {
    id: "USR-1007",
    name: "Hoàng Đức Long",
    email: "long.hoang@antam.demo",
    phone: "0918 456 723",
    role: "ROLE_USER",
    scope: "FACILITY",
    status: "INACTIVE",
    organization: "Hệ thống Y tế An Tâm",
    facility: "Bệnh viện Quốc tế An Tâm",
    createdAt: "2025-05-27",
    lastActive: "1 tháng trước",
  },
  {
    id: "USR-1008",
    name: "Bùi Yến Nhi",
    email: "nhi.bui@minhtam.demo",
    phone: "0963 852 741",
    role: "ROLE_USER",
    scope: "ORGANIZATION",
    status: "ACTIVE",
    organization: "Tập đoàn Y tế Minh Tâm",
    createdAt: "2025-06-11",
    lastActive: "3 giờ trước",
  },
  {
    id: "USR-1009",
    name: "Dương Anh Tuấn",
    email: "tuan.duong@queuecare.demo",
    phone: "0905 678 123",
    role: "ROLE_ADMIN",
    scope: "SYSTEM",
    status: "INACTIVE",
    createdAt: "2025-07-04",
    lastActive: "2 tháng trước",
  },
  {
    id: "USR-1010",
    name: "Ngô Thanh Hà",
    email: "ha.ngo@antam.demo",
    phone: "0922 333 444",
    role: "ROLE_USER",
    scope: "FACILITY",
    status: "ACTIVE",
    organization: "Hệ thống Y tế An Tâm",
    facility: "Phòng khám Quận 7",
    createdAt: "2025-07-19",
    lastActive: "Hôm qua",
  },
  {
    id: "USR-1011",
    name: "Đặng Minh Quân",
    email: "quan.dang@hoabinh.demo",
    phone: "0944 555 666",
    role: "ROLE_USER",
    scope: "ORGANIZATION",
    status: "ACTIVE",
    organization: "Bệnh viện Đa khoa Hòa Bình",
    createdAt: "2025-08-03",
    lastActive: "5 giờ trước",
  },
  {
    id: "USR-1012",
    name: "Lý Khánh Linh",
    email: "linh.ly@minhtam.demo",
    phone: "0981 222 333",
    role: "ROLE_ADMIN",
    scope: "FACILITY",
    status: "ACTIVE",
    organization: "Tập đoàn Y tế Minh Tâm",
    facility: "Bệnh viện Trung tâm",
    createdAt: "2025-08-22",
    lastActive: "6 giờ trước",
  },
  {
    id: "USR-1013",
    name: "Mai Gia Huy",
    email: "huy.mai@antam.demo",
    phone: "0903 111 222",
    role: "ROLE_USER",
    scope: "SYSTEM",
    status: "INACTIVE",
    createdAt: "2025-09-09",
    lastActive: "3 tuần trước",
  },
  {
    id: "USR-1014",
    name: "Cao Bảo Châu",
    email: "chau.cao@queuecare.demo",
    phone: "0938 777 888",
    role: "ROLE_USER",
    scope: "FACILITY",
    status: "ACTIVE",
    organization: "Bệnh viện Đa khoa Hòa Bình",
    facility: "Bệnh viện Quốc tế An Tâm",
    createdAt: "2025-10-01",
    lastActive: "Hôm nay",
  },
];
