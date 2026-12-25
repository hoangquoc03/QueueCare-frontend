import type { Metadata } from "next";
import { PatientPortalHome } from "@/components/patient-portal/patient-portal-home";

export const metadata: Metadata = {
  title: "QUEUECARE | Cổng bệnh nhân",
  description:
    "Khám phá chuyên khoa, cơ sở y tế và bác sĩ phù hợp cùng QUEUECARE.",
};

export default function PatientPortalPage() {
  return <PatientPortalHome />;
}
