import type { ReactNode } from "react";
import { PatientPortalLayout } from "@/components/patient-portal/patient-portal-layout";

type PatientPortalRootLayoutProps = {
  children: ReactNode;
};

export default function PatientPortalRootLayout({
  children,
}: PatientPortalRootLayoutProps) {
  return <PatientPortalLayout>{children}</PatientPortalLayout>;
}
