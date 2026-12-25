import Image from "next/image";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { MockHospital } from "@/lib/mock-data/hospitals";

type HospitalCardProps = {
  hospital: MockHospital;
  onViewDetails: (hospital: MockHospital) => void;
  onSelect: (hospital: MockHospital) => void;
};

export function HospitalCard({
  hospital,
  onViewDetails,
  onSelect,
}: HospitalCardProps) {
  return (
    <article className="patient-soft-raised patient-soft-hover flex h-full flex-col rounded-[22px] p-3.5 sm:rounded-[24px] sm:p-4">
      <div className="relative aspect-[16/8] overflow-hidden rounded-[17px] bg-[var(--patient-soft-blue)]">
        <Image
          src={hospital.image}
          alt={`Ảnh minh họa: ${hospital.name}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover"
        />
        <span className="absolute left-3 top-3 rounded-full border border-white/75 bg-white/92 px-2.5 py-1 text-[9px] font-semibold text-[var(--patient-deep-teal)] shadow-sm backdrop-blur-sm">
          Hình ảnh minh họa
        </span>
        <span className="absolute bottom-3 right-3 rounded-full bg-[var(--patient-mint)] px-2.5 py-1 text-[9px] font-medium text-[var(--patient-primary)] backdrop-blur-sm">
          {hospital.facilityType}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
        <h3 className="text-[15px] font-semibold leading-5 text-[var(--patient-deep-teal)] sm:text-base">
          {hospital.name}
        </h3>
        <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-4 text-[#617780]">
          <MapPin
            aria-hidden="true"
            size={14}
            className="mt-0.5 shrink-0 text-[var(--patient-primary)]"
          />
          <span>
            {hospital.address}, {hospital.province}
          </span>
        </p>
        <p className="mt-3 min-h-10 text-xs leading-5 text-[#617780]">
          {hospital.description}
        </p>

        <div className="mt-4">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--patient-deep-teal)]">
            Chuyên khoa nổi bật
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {hospital.specialties.map((specialty) => (
              <span
                key={specialty}
                className="rounded-full border border-[var(--patient-border)] bg-[var(--patient-mint)] px-2.5 py-1 text-[10px] text-[var(--patient-deep-teal)]"
              >
                {specialty}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--patient-deep-teal)]">
            Dịch vụ tham khảo
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5">
            {hospital.services.slice(0, 3).map((service) => (
              <li
                key={service}
                className="flex items-center gap-1.5 text-[10px] text-[#617780]"
              >
                <span
                  aria-hidden="true"
                  className="size-1 rounded-full bg-[var(--patient-primary)]"
                />
                {service}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <button
            type="button"
            onClick={() => onViewDetails(hospital)}
            className="patient-soft-press inline-flex h-10 items-center justify-center gap-1 rounded-full border border-[var(--patient-border)] bg-[var(--patient-soft-blue)] px-2 text-[11px] font-semibold text-[var(--patient-deep-teal)] transition hover:border-[var(--patient-primary)]/30 hover:bg-white sm:text-xs"
          >
            Xem chi tiết
            <ArrowUpRight aria-hidden="true" size={13} />
          </button>
          <button
            type="button"
            onClick={() => onSelect(hospital)}
            className="patient-soft-press inline-flex h-11 items-center justify-center rounded-full bg-[#397B8C] px-3 text-xs font-semibold text-white shadow-[4px_4px_10px_rgba(57,123,140,0.16),-3px_-3px_8px_rgba(255,255,255,0.82)] transition hover:bg-[#2F6878] sm:text-xs"
          >
            Chọn bệnh viện
          </button>
        </div>
      </div>
    </article>
  );
}
