import { ArrowUpRight, BadgeCheck, CalendarDays, Star } from "lucide-react";
import type { PatientPortalDoctor } from "@/lib/mock-data/patient-portal";

type FeaturedDoctorsProps = {
  doctors: PatientPortalDoctor[];
};

const avatarTones = [
  "bg-[#e6eded] text-[#647D91]",
  "bg-[#e9eeeb] text-[#789080]",
  "bg-[#f0ede7] text-[#a28d6d]",
  "bg-[#e9edef] text-[#6e8591]",
];

function getInitials(name: string) {
  return name
    .replace(/^BS\.\s*/i, "")
    .split(/\s+/)
    .slice(-2)
    .map((part) => part.charAt(0).toLocaleUpperCase("vi"))
    .join("");
}

export function FeaturedDoctors({ doctors }: FeaturedDoctorsProps) {
  return (
    <section id="doctors" className="scroll-mt-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#82949b]">
            ĐỘI NGŨ CHUYÊN MÔN
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[#344C5C] sm:text-2xl">
            Bác sĩ nổi bật
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#8B969B] sm:text-sm">
            Thông tin bác sĩ mẫu để bạn khám phá chuyên môn phù hợp.
          </p>
        </div>
        <span className="text-[11px] text-[#929da1]">
          {doctors.length} bác sĩ
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {doctors.map((doctor, index) => (
          <article
            key={doctor.id}
            className="patient-soft-raised patient-soft-hover rounded-[22px] p-4 sm:p-5"
          >
            <div className="flex items-center gap-3">
              <span
                className={`flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${avatarTones[index % avatarTones.length]}`}
              >
                {getInitials(doctor.name)}
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-[#344C5C]">
                  {doctor.name}
                </h3>
                <p className="mt-0.5 truncate text-[10px] text-[#8B969B]">
                  {doctor.title}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#e8eeee] px-2.5 py-1 text-[10px] font-semibold text-[#647D91]">
                {doctor.specialty}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9b855e]">
                <Star aria-hidden="true" size={12} fill="currentColor" />
                {doctor.rating}
              </span>
            </div>

            <p className="mt-3 flex items-start gap-2 text-[11px] leading-4 text-[#849196]">
              <BadgeCheck
                aria-hidden="true"
                size={14}
                className="mt-0.5 shrink-0 text-[#8BAE9B]"
              />
              {doctor.experience} năm kinh nghiệm
            </p>
            <p className="mt-2 min-h-8 text-[11px] leading-4 text-[#8B969B]">
              {doctor.hospital}
            </p>

            <div className="patient-soft-inset mt-4 flex items-center gap-2 rounded-xl px-3 py-2.5 text-[11px] text-[#71838c]">
              <CalendarDays
                aria-hidden="true"
                size={14}
                className="shrink-0"
              />
              <span>
                Tham khảo:{" "}
                <span className="font-semibold text-[#526c7c]">
                  {doctor.nextAvailable}
                </span>
              </span>
            </div>
            <a
              href="#booking-guide"
              className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#647D91] transition-colors hover:bg-white/70 hover:text-[#344C5C]"
            >
              Cách đặt lịch khám
              <ArrowUpRight aria-hidden="true" size={14} />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
