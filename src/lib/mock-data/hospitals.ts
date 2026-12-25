export const hospitalFacilityTypes = [
  "Bệnh viện đa khoa",
  "Bệnh viện chuyên khoa",
  "Phòng khám đa khoa",
  "Trung tâm y tế",
] as const;

export type HospitalFacilityType = (typeof hospitalFacilityTypes)[number];

export type MockHospital = {
  id: string;
  name: string;
  province: string;
  district: string;
  address: string;
  description: string;
  facilityType: HospitalFacilityType;
  specialties: string[];
  services: string[];
  image: string;
  phone: string;
  email: string;
  openingHours: string;
};

export const mockHospitals: MockHospital[] = [
  {
    id: "facility-001",
    name: "Trung tâm Y khoa Mộc Lan",
    province: "TP. Hồ Chí Minh",
    district: "Quận 3",
    address: "Minh họa: Đường Nguyễn Đình Chiểu, Quận 3",
    description:
      "Cơ sở y tế đa khoa minh họa với không gian khám thân thiện và nhiều chuyên khoa.",
    facilityType: "Bệnh viện đa khoa",
    specialties: ["Tim mạch", "Nội tổng quát", "Nhi khoa"],
    services: ["Khám tổng quát", "Xét nghiệm", "Chẩn đoán hình ảnh"],
    image: "/images/patient-portal/hospital-general.svg",
    phone: "028 0000 0101",
    email: "moclan@example.test",
    openingHours: "Thứ Hai – Thứ Bảy, 07:30 – 17:00",
  },
  {
    id: "facility-002",
    name: "Phòng khám Đa khoa Bình Yên",
    province: "TP. Hồ Chí Minh",
    district: "Quận 7",
    address: "Minh họa: Đường Nguyễn Thị Thập, Quận 7",
    description:
      "Phòng khám minh họa phục vụ nhu cầu tư vấn sức khỏe và khám chuyên khoa.",
    facilityType: "Phòng khám đa khoa",
    specialties: ["Da liễu", "Răng - Hàm - Mặt", "Nội tổng quát"],
    services: ["Khám chuyên khoa", "Tư vấn sức khỏe", "Xét nghiệm"],
    image: "/images/patient-portal/community-clinic.svg",
    phone: "028 0000 0102",
    email: "binhyen@example.test",
    openingHours: "Thứ Hai – Chủ Nhật, 08:00 – 20:00",
  },
  {
    id: "facility-003",
    name: "Bệnh viện Chuyên khoa Ánh Dương",
    province: "Hà Nội",
    district: "Cầu Giấy",
    address: "Minh họa: Phố Duy Tân, Cầu Giấy",
    description:
      "Bệnh viện chuyên khoa minh họa, tập trung vào thăm khám và chăm sóc sức khỏe chuyên sâu.",
    facilityType: "Bệnh viện chuyên khoa",
    specialties: ["Thần kinh", "Mắt", "Cơ xương khớp"],
    services: ["Khám chuyên khoa", "Chẩn đoán hình ảnh", "Vật lý trị liệu"],
    image: "/images/patient-portal/hospital-specialty.svg",
    phone: "024 0000 0103",
    email: "anhduong@example.test",
    openingHours: "Thứ Hai – Thứ Bảy, 07:00 – 17:30",
  },
  {
    id: "facility-004",
    name: "Trung tâm Y tế Mây Xanh",
    province: "Hà Nội",
    district: "Ba Đình",
    address: "Minh họa: Phố Đội Cấn, Ba Đình",
    description:
      "Trung tâm y tế minh họa với các dịch vụ chăm sóc sức khỏe ban đầu.",
    facilityType: "Trung tâm y tế",
    specialties: ["Nội tổng quát", "Nhi khoa", "Hô hấp"],
    services: ["Khám tổng quát", "Tiêm chủng", "Tư vấn sức khỏe"],
    image: "/images/patient-portal/hospital-general.svg",
    phone: "024 0000 0104",
    email: "mayxanh@example.test",
    openingHours: "Thứ Hai – Thứ Sáu, 07:30 – 16:30",
  },
  {
    id: "facility-005",
    name: "Phòng khám Sức khỏe An Nhiên",
    province: "Đà Nẵng",
    district: "Hải Châu",
    address: "Minh họa: Đường Lê Duẩn, Hải Châu",
    description:
      "Phòng khám minh họa với lựa chọn thăm khám linh hoạt cho gia đình.",
    facilityType: "Phòng khám đa khoa",
    specialties: ["Tim mạch", "Nhi khoa", "Răng - Hàm - Mặt"],
    services: ["Khám chuyên khoa", "Xét nghiệm", "Chăm sóc gia đình"],
    image: "/images/patient-portal/community-clinic.svg",
    phone: "0236 000 0105",
    email: "annhien@example.test",
    openingHours: "Thứ Hai – Chủ Nhật, 08:00 – 19:00",
  },
  {
    id: "facility-006",
    name: "Bệnh viện Đa khoa Hòa Bình",
    province: "Đà Nẵng",
    district: "Thanh Khê",
    address: "Minh họa: Đường Điện Biên Phủ, Thanh Khê",
    description:
      "Cơ sở đa khoa minh họa với dịch vụ khám, tư vấn và hỗ trợ chẩn đoán.",
    facilityType: "Bệnh viện đa khoa",
    specialties: ["Nội tổng quát", "Hô hấp", "Tim mạch"],
    services: ["Khám tổng quát", "Chẩn đoán hình ảnh", "Xét nghiệm"],
    image: "/images/patient-portal/hospital-general.svg",
    phone: "0236 000 0106",
    email: "hoabinh@example.test",
    openingHours: "Thứ Hai – Thứ Bảy, 07:00 – 18:00",
  },
  {
    id: "facility-007",
    name: "Trung tâm Chăm sóc Sông Hậu",
    province: "Cần Thơ",
    district: "Ninh Kiều",
    address: "Minh họa: Đường 30 Tháng 4, Ninh Kiều",
    description:
      "Trung tâm chăm sóc minh họa dành cho nhu cầu tư vấn và theo dõi sức khỏe.",
    facilityType: "Trung tâm y tế",
    specialties: ["Nhi khoa", "Nội tổng quát", "Da liễu"],
    services: ["Tư vấn sức khỏe", "Tiêm chủng", "Khám tổng quát"],
    image: "/images/patient-portal/hospital-general.svg",
    phone: "0292 000 0107",
    email: "songhau@example.test",
    openingHours: "Thứ Hai – Thứ Bảy, 07:30 – 17:00",
  },
  {
    id: "facility-008",
    name: "Bệnh viện Chuyên khoa Hải Đăng",
    province: "TP. Hồ Chí Minh",
    district: "Tân Bình",
    address: "Minh họa: Đường Cộng Hòa, Tân Bình",
    description:
      "Bệnh viện chuyên khoa minh họa với nhiều lựa chọn thăm khám theo nhu cầu.",
    facilityType: "Bệnh viện chuyên khoa",
    specialties: ["Mắt", "Thần kinh", "Cơ xương khớp"],
    services: ["Khám chuyên khoa", "Vật lý trị liệu", "Chẩn đoán hình ảnh"],
    image: "/images/patient-portal/hospital-specialty.svg",
    phone: "028 0000 0108",
    email: "haidang@example.test",
    openingHours: "Thứ Hai – Thứ Bảy, 07:00 – 17:30",
  },
  {
    id: "facility-009",
    name: "Phòng khám Đa khoa Tâm Mộc",
    province: "Cần Thơ",
    district: "Cái Răng",
    address: "Minh họa: Đường Quang Trung, Cái Răng",
    description:
      "Phòng khám đa khoa minh họa với các dịch vụ cơ bản cho mọi lứa tuổi.",
    facilityType: "Phòng khám đa khoa",
    specialties: ["Răng - Hàm - Mặt", "Nội tổng quát", "Hô hấp"],
    services: ["Khám tổng quát", "Xét nghiệm", "Tư vấn sức khỏe"],
    image: "/images/patient-portal/community-clinic.svg",
    phone: "0292 000 0109",
    email: "tammoc@example.test",
    openingHours: "Thứ Hai – Chủ Nhật, 08:00 – 19:00",
  },
];
