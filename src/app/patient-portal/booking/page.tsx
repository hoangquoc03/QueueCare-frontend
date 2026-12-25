import type { Metadata } from "next";
import { BookingPage } from "@/components/patient-portal/booking/booking-page";

export const metadata: Metadata = {
  title: "Chọn ngày khám | QUEUECARE",
  description: "Giao diện demo chọn ngày và khung giờ khám của QUEUECARE.",
};

export default function PatientBookingPage() {
  return <BookingPage />;
}
