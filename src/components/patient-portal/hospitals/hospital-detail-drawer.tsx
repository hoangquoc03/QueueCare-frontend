"use client";

import { useEffect } from "react";
import Image from "next/image";
import {
  Building2,
  CalendarClock,
  Check,
  Clock3,
  Mail,
  MapPin,
  Phone,
  X,
} from "lucide-react";
import type { MockHospital } from "@/lib/mock-data/hospitals";

type HospitalDetailDrawerProps = {
  hospital: MockHospital | null;
  onClose: () => void;
  onSelect: (hospital: MockHospital) => void;
};

export function HospitalDetailDrawer({
  hospital,
  onClose,
  onSelect,
}: HospitalDetailDrawerProps) {
  useEffect(() => {
    if (!hospital) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [hospital, onClose]);

  if (!hospital) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center lg:items-stretch lg:justify-end">
      <button
        type="button"
        aria-label="Đóng chi tiết bệnh viện"
        onClick={onClose}
        className="absolute inset-0 bg-[var(--patient-deep-teal)]/20 backdrop-blur-[2px]"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="hospital-detail-title"
        className="relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] border border-[var(--patient-border)] bg-[var(--patient-surface)] p-5 shadow-[12px_12px_36px_rgba(99,126,133,0.18),-8px_-8px_24px_rgba(255,255,255,0.88)] sm:max-w-[600px] sm:rounded-[28px] sm:p-6 lg:max-h-full lg:max-w-[560px] lg:rounded-none lg:rounded-l-[28px] lg:p-7"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--patient-deep-teal)]">
            <Building2 aria-hidden="true" size={15} />
            Thông tin cơ sở y tế
          </div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="patient-soft-raised-sm flex size-9 items-center justify-center rounded-full text-[var(--patient-secondary-text)] transition hover:text-[var(--patient-deep-teal)]"
          >
            <X aria-hidden="true" size={17} />
          </button>
        </div>

        <div className="relative aspect-[16/8] overflow-hidden rounded-[20px] bg-[var(--patient-soft-blue)]">
          <Image
            src={hospital.image}
            alt={`Ảnh minh họa: ${hospital.name}`}
            fill
            sizes="(max-width: 600px) 100vw, 560px"
            className="object-cover"
          />
          <span className="absolute bottom-3 left-3 rounded-full border border-white/75 bg-white/92 px-2.5 py-1 text-[9px] font-semibold text-[var(--patient-deep-teal)] backdrop-blur-sm">
            Hình ảnh minh họa
          </span>
        </div>

        <span className="mt-5 inline-flex rounded-full bg-[var(--patient-mint)] px-3 py-1.5 text-[10px] font-semibold text-[var(--patient-primary)]">
          {hospital.facilityType}
        </span>
        <h2
          id="hospital-detail-title"
          className="mt-2 text-xl font-semibold leading-7 text-[var(--patient-deep-teal)] sm:text-2xl"
        >
          {hospital.name}
        </h2>
        <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-[#617780]">
          <MapPin
            aria-hidden="true"
            size={15}
            className="mt-0.5 shrink-0 text-[var(--patient-primary)]"
          />
          <span>
            {hospital.address}, {hospital.district}, {hospital.province}
          </span>
        </p>
        <p className="mt-4 text-sm leading-6 text-[#617780]">
          {hospital.description}
        </p>

        <section className="mt-5" aria-labelledby="detail-specialties">
          <h3
            id="detail-specialties"
            className="text-xs font-semibold text-[var(--patient-deep-teal)]"
          >
            Chuyên khoa nổi bật
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {hospital.specialties.map((specialty) => (
              <span
                key={specialty}
                className="patient-soft-raised-sm rounded-full bg-[var(--patient-mint)] px-3 py-1.5 text-[11px] text-[var(--patient-deep-teal)]"
              >
                {specialty}
              </span>
            ))}
          </div>
        </section>

        <section className="mt-5" aria-labelledby="detail-services">
          <h3
            id="detail-services"
            className="text-xs font-semibold text-[var(--patient-deep-teal)]"
          >
            Dịch vụ nổi bật
          </h3>
          <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {hospital.services.map((service) => (
              <li
                key={service}
                className="flex items-center gap-2 rounded-xl border border-[var(--patient-border)] bg-[var(--patient-soft-blue)]/55 px-3 py-2.5 text-[11px] text-[#617780]"
              >
                <Check
                  aria-hidden="true"
                  size={14}
                  className="shrink-0 text-[var(--patient-success)]"
                />
                {service}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-5" aria-labelledby="detail-contact">
          <h3
            id="detail-contact"
            className="text-xs font-semibold text-[var(--patient-deep-teal)]"
          >
            Liên hệ tham khảo
          </h3>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <p className="flex items-center gap-2 rounded-xl border border-[var(--patient-border)] bg-[var(--patient-soft-blue)]/55 px-3 py-2.5 text-[11px] text-[#617780]">
              <Phone
                aria-hidden="true"
                size={14}
                className="shrink-0 text-[var(--patient-primary)]"
              />
              {hospital.phone}
            </p>
            <p className="flex min-w-0 items-center gap-2 rounded-xl border border-[var(--patient-border)] bg-[var(--patient-soft-blue)]/55 px-3 py-2.5 text-[11px] text-[#617780]">
              <Mail
                aria-hidden="true"
                size={14}
                className="shrink-0 text-[var(--patient-primary)]"
              />
              <span className="truncate">{hospital.email}</span>
            </p>
            <p className="flex items-center gap-2 rounded-xl border border-[var(--patient-border)] bg-[var(--patient-soft-blue)]/55 px-3 py-2.5 text-[11px] text-[#617780] sm:col-span-2">
              <Clock3
                aria-hidden="true"
                size={14}
                className="shrink-0 text-[var(--patient-primary)]"
              />
              {hospital.openingHours}
            </p>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[10px] text-[#617780]">
            <CalendarClock aria-hidden="true" size={12} />
            Thông tin liên hệ và giờ mở cửa chỉ mang tính minh họa.
          </p>
        </section>

        <div className="mt-6 grid grid-cols-2 gap-2 border-t border-[var(--patient-border)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="patient-soft-press h-11 rounded-full border border-[var(--patient-border)] bg-[var(--patient-soft-blue)] text-xs font-semibold text-[var(--patient-deep-teal)] transition hover:bg-white"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={() => onSelect(hospital)}
            className="patient-soft-press h-11 rounded-full bg-[#397B8C] text-xs font-semibold text-white shadow-[4px_4px_10px_rgba(57,123,140,0.16),-3px_-3px_8px_rgba(255,255,255,0.82)] transition hover:bg-[#2F6878]"
          >
            Chọn bệnh viện
          </button>
        </div>
      </aside>
    </div>
  );
}
