import type { Metadata } from "next";
import { HospitalSelectionPage } from "@/components/patient-portal/hospitals/hospital-selection-page";

export const metadata: Metadata = {
  title: "Chọn bệnh viện | QUEUECARE",
  description:
    "Khám phá và lựa chọn bệnh viện hoặc cơ sở y tế phù hợp với nhu cầu của bạn.",
};

export default function PatientHospitalsPage() {
  return <HospitalSelectionPage />;
}
