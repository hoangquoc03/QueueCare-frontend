export type SpecialtyIconKey =
  | "heart"
  | "brain"
  | "smile"
  | "eye"
  | "baby"
  | "lungs"
  | "bone"
  | "general";

export type PatientPortalSpecialty = {
  id: string;
  name: string;
  description: string;
  doctorCount: number;
  icon: SpecialtyIconKey;
};

export type PatientPortalHospital = {
  id: string;
  name: string;
  location: string;
  rating: string;
  reviewCount: number;
  description: string;
  specialties: string[];
};

export type PatientPortalDoctor = {
  id: string;
  name: string;
  title: string;
  specialty: string;
  hospital: string;
  experience: number;
  rating: string;
  nextAvailable: string;
};

export const patientPortalSpecialties: PatientPortalSpecialty[] = [
  {
    id: "cardiology",
    name: "Tim mạch",
    description: "Tim và hệ tuần hoàn",
    doctorCount: 18,
    icon: "heart",
  },
  {
    id: "neurology",
    name: "Thần kinh",
    description: "Não bộ và hệ thần kinh",
    doctorCount: 12,
    icon: "brain",
  },
  {
    id: "dental",
    name: "Răng - Hàm - Mặt",
    description: "Chăm sóc sức khỏe răng miệng",
    doctorCount: 16,
    icon: "smile",
  },
  {
    id: "ophthalmology",
    name: "Mắt",
    description: "Thị lực và chăm sóc mắt",
    doctorCount: 9,
    icon: "eye",
  },
  {
    id: "pediatrics",
    name: "Nhi khoa",
    description: "Chăm sóc sức khỏe trẻ em",
    doctorCount: 14,
    icon: "baby",
  },
  {
    id: "respiratory",
    name: "Hô hấp",
    description: "Phổi và đường hô hấp",
    doctorCount: 11,
    icon: "lungs",
  },
  {
    id: "orthopedics",
    name: "Cơ xương khớp",
    description: "Xương, khớp và vận động",
    doctorCount: 13,
    icon: "bone",
  },
  {
    id: "general-medicine",
    name: "Nội tổng quát",
    description: "Khám và tư vấn sức khỏe tổng quát",
    doctorCount: 22,
    icon: "general",
  },
];

export const patientPortalHospitals: PatientPortalHospital[] = [
  {
    id: "central-care",
    name: "Bệnh viện Đa khoa Tâm An",
    location: "Quận 3, TP. Hồ Chí Minh",
    rating: "4.9",
    reviewCount: 128,
    description:
      "Đội ngũ chuyên môn đa lĩnh vực, không gian khám chữa bệnh thân thiện.",
    specialties: ["Tim mạch", "Nội tổng quát", "Nhi khoa"],
  },
  {
    id: "green-valley",
    name: "Bệnh viện An Bình",
    location: "Cầu Giấy, Hà Nội",
    rating: "4.8",
    reviewCount: 96,
    description:
      "Chăm sóc sức khỏe toàn diện với quy trình thăm khám rõ ràng.",
    specialties: ["Thần kinh", "Mắt", "Cơ xương khớp"],
  },
  {
    id: "river-clinic",
    name: "Trung tâm Y khoa Sông Xanh",
    location: "Quận 7, TP. Hồ Chí Minh",
    rating: "4.7",
    reviewCount: 84,
    description:
      "Trung tâm y khoa hiện đại, chú trọng trải nghiệm của người bệnh.",
    specialties: ["Răng - Hàm - Mặt", "Hô hấp", "Nội tổng quát"],
  },
];

export const patientPortalDoctors: PatientPortalDoctor[] = [
  {
    id: "doctor-lan",
    name: "BS. Nguyễn Ngọc Lan",
    title: "Bác sĩ Chuyên khoa II",
    specialty: "Tim mạch",
    hospital: "Bệnh viện Đa khoa Tâm An",
    experience: 16,
    rating: "4.9",
    nextAvailable: "Hôm nay, 14:30",
  },
  {
    id: "doctor-minh",
    name: "BS. Trần Quang Minh",
    title: "Bác sĩ Chuyên khoa I",
    specialty: "Thần kinh",
    hospital: "Bệnh viện An Bình",
    experience: 12,
    rating: "4.8",
    nextAvailable: "Ngày mai, 09:00",
  },
  {
    id: "doctor-huong",
    name: "BS. Lê Thu Hương",
    title: "Bác sĩ Nhi khoa",
    specialty: "Nhi khoa",
    hospital: "Bệnh viện Đa khoa Tâm An",
    experience: 10,
    rating: "4.9",
    nextAvailable: "Hôm nay, 16:00",
  },
  {
    id: "doctor-khai",
    name: "BS. Phạm Đăng Khải",
    title: "Bác sĩ Răng - Hàm - Mặt",
    specialty: "Răng - Hàm - Mặt",
    hospital: "Trung tâm Y khoa Sông Xanh",
    experience: 14,
    rating: "4.8",
    nextAvailable: "Ngày mai, 10:30",
  },
];
