"use client";

import { ArrowUpRight, Building2, MapPin, Star } from "lucide-react";
import type { PatientPortalHospital } from "@/lib/mock-data/patient-portal";

type FeaturedHospitalsProps = {
  hospitals: PatientPortalHospital[];
  onSelect: (hospital: string) => void;
};

export function FeaturedHospitals({
  hospitals,
  onSelect,
}: FeaturedHospitalsProps) {
  return (
    <section id="hospitals" className="scroll-mt-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#82949b]">
            CƠ SỞ Y TẾ
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[#344C5C] sm:text-2xl">
            Bệnh viện nổi bật
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#8B969B] sm:text-sm">
            Một vài cơ sở để bạn tham khảo.
          </p>
        </div>
        <span className="text-[11px] text-[#929da1]">
          {hospitals.length} cơ sở
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {hospitals.map((hospital, index) => (
          <article
            key={hospital.id}
            className="patient-soft-raised patient-soft-hover flex h-full flex-col rounded-[22px] p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-[15px] ${
                  index % 2 === 0
                    ? "bg-[#e6eded] text-[#647D91]"
                    : "bg-[#e9eeeb] text-[#7c9686]"
                }`}
              >
                <Building2 aria-hidden="true" size={21} strokeWidth={1.8} />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#eaf0ec] px-2.5 py-1 text-[11px] font-semibold text-[#718b79]">
                <Star aria-hidden="true" size={12} fill="currentColor" />
                {hospital.rating}
                <span className="font-normal text-[#91a095]">
                  ({hospital.reviewCount})
                </span>
              </span>
            </div>

            <h3 className="mt-4 text-[15px] font-semibold leading-5 text-[#344C5C]">
              {hospital.name}
            </h3>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#8B969B]">
              <MapPin aria-hidden="true" size={13} className="shrink-0" />
              {hospital.location}
            </p>
            <p className="mt-3 min-h-10 text-xs leading-5 text-[#7f8b90]">
              {hospital.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {hospital.specialties.map((specialty) => (
                <span
                  key={specialty}
                  className="rounded-full border border-[#e0e6e6] bg-white/55 px-2.5 py-1 text-[10px] text-[#78878d]"
                >
                  {specialty}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onSelect(hospital.name)}
              className="patient-soft-press mt-5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-[#e9eeee] text-xs font-semibold text-[#526c7c] transition-colors hover:bg-[#e3eaea]"
            >
              Tìm bác sĩ tại đây
              <ArrowUpRight aria-hidden="true" size={14} />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
