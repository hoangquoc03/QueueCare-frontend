"use client";

import {
  Activity,
  Baby,
  Bone,
  Brain,
  Eye,
  HeartPulse,
  Smile,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import type {
  PatientPortalSpecialty,
  SpecialtyIconKey,
} from "@/lib/mock-data/patient-portal";

type SpecialtyGridProps = {
  specialties: PatientPortalSpecialty[];
  activeQuery: string;
  onSelect: (specialty: string) => void;
};

const specialtyIcons: Record<SpecialtyIconKey, LucideIcon> = {
  heart: HeartPulse,
  brain: Brain,
  smile: Smile,
  eye: Eye,
  baby: Baby,
  lungs: Activity,
  bone: Bone,
  general: Stethoscope,
};

export function SpecialtyGrid({
  specialties,
  activeQuery,
  onSelect,
}: SpecialtyGridProps) {
  return (
    <section id="specialties" className="scroll-mt-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#82949b]">
            BẮT ĐẦU TỪ ĐÂU
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[#344C5C] sm:text-2xl">
            Khám phá chuyên khoa
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#8B969B] sm:text-sm">
            Tìm hiểu các lĩnh vực chăm sóc sức khỏe phổ biến.
          </p>
        </div>
        <span className="text-[11px] text-[#929da1]">
          {specialties.length} chuyên khoa
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {specialties.map((specialty, index) => {
          const Icon = specialtyIcons[specialty.icon];
          const active =
            activeQuery === specialty.name.toLocaleLowerCase("vi");

          return (
            <button
              key={specialty.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(specialty.name)}
              className={`patient-soft-raised patient-soft-hover rounded-[20px] p-3.5 text-left sm:rounded-[22px] sm:p-4 ${
                active ? "ring-1 ring-[#9babb2]" : ""
              }`}
            >
              <span
                className={`flex size-10 items-center justify-center rounded-[14px] sm:size-11 ${
                  index % 4 === 0
                    ? "bg-[#e7eeee] text-[#647D91]"
                    : index % 4 === 1
                      ? "bg-[#e9eeee] text-[#718896]"
                      : index % 4 === 2
                        ? "bg-[#edf0eb] text-[#829784]"
                        : "bg-[#f0ede7] text-[#ad9674]"
                }`}
              >
                <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
              </span>
              <span className="mt-3 block text-[13px] font-semibold leading-5 text-[#3d505a] sm:text-sm">
                {specialty.name}
              </span>
              <span className="mt-1 block min-h-8 text-[10px] leading-4 text-[#89959a] sm:text-[11px]">
                {specialty.description}
              </span>
              <span className="mt-2 block text-[10px] font-medium text-[#758891]">
                {specialty.doctorCount} bác sĩ
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
