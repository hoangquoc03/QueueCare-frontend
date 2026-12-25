"use client";

import { useState, type ReactNode } from "react";
import { PatientPortalHeader } from "@/components/patient-portal/patient-portal-header";
import { PatientPortalSearchProvider } from "@/components/patient-portal/patient-portal-search-context";

type PatientPortalLayoutProps = {
  children: ReactNode;
};

export function PatientPortalLayout({ children }: PatientPortalLayoutProps) {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <PatientPortalSearchProvider
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
    >
      <div className="min-h-screen bg-[var(--patient-background)] p-2 text-[var(--patient-text)] sm:p-4 lg:p-6">
        <div className="patient-soft-raised mx-auto flex min-h-[calc(100vh-1rem)] max-w-[1480px] flex-col overflow-hidden rounded-[24px] bg-[var(--patient-surface)] sm:min-h-[calc(100vh-2rem)] sm:rounded-[30px] lg:min-h-[calc(100vh-3rem)]">
          <PatientPortalHeader />
          <main className="flex-1">{children}</main>
          <footer className="mx-4 border-t border-[var(--patient-border)] px-1 py-5 text-center text-xs text-[var(--patient-secondary-text)] sm:mx-8 sm:py-6 lg:mx-12">
            QUEUECARE · Cổng thông tin dành cho bệnh nhân
            <span className="mt-1 block text-[11px]">
              Thông tin bệnh viện, bác sĩ và lịch khám trên trang này là dữ liệu
              minh họa.
            </span>
          </footer>
        </div>
      </div>
    </PatientPortalSearchProvider>
  );
}
