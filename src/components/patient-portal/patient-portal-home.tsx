"use client";

import { useMemo } from "react";
import { Search, Sparkles } from "lucide-react";
import {
  patientPortalDoctors,
  patientPortalHospitals,
  patientPortalSpecialties,
} from "@/lib/mock-data/patient-portal";
import { BookingGuide } from "@/components/patient-portal/booking-guide";
import { FeaturedDoctors } from "@/components/patient-portal/featured-doctors";
import { FeaturedHospitals } from "@/components/patient-portal/featured-hospitals";
import { SpecialtyGrid } from "@/components/patient-portal/specialty-grid";
import { usePatientPortalSearch } from "@/components/patient-portal/patient-portal-search-context";

export function PatientPortalHome() {
  const { searchQuery, setSearchQuery } = usePatientPortalSearch();
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("vi");

  const filteredSpecialties = useMemo(
    () =>
      patientPortalSpecialties.filter((specialty) =>
        `${specialty.name} ${specialty.description}`
          .toLocaleLowerCase("vi")
          .includes(normalizedQuery),
      ),
    [normalizedQuery],
  );

  const filteredHospitals = useMemo(
    () =>
      patientPortalHospitals.filter((hospital) =>
        `${hospital.name} ${hospital.location} ${hospital.description} ${hospital.specialties.join(" ")}`
          .toLocaleLowerCase("vi")
          .includes(normalizedQuery),
      ),
    [normalizedQuery],
  );

  const filteredDoctors = useMemo(
    () =>
      patientPortalDoctors.filter((doctor) =>
        `${doctor.name} ${doctor.title} ${doctor.specialty} ${doctor.hospital}`
          .toLocaleLowerCase("vi")
          .includes(normalizedQuery),
      ),
    [normalizedQuery],
  );

  const hasResults =
    filteredSpecialties.length > 0 ||
    filteredHospitals.length > 0 ||
    filteredDoctors.length > 0;

  function chooseSpecialty(specialty: string) {
    setSearchQuery(specialty);
    document.getElementById("doctors")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function chooseHospital(hospital: string) {
    setSearchQuery(hospital);
    document.getElementById("doctors")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <div id="home" className="px-4 pb-8 pt-6 sm:px-7 sm:pt-9 lg:px-10 lg:pt-12">
      <section className="relative overflow-hidden rounded-[28px] border border-white/80 bg-[#edf1f1] px-5 py-7 shadow-[inset_2px_2px_8px_rgba(183,195,198,0.22),inset_-2px_-2px_8px_rgba(255,255,255,0.8)] sm:px-8 sm:py-9 lg:px-12 lg:py-12">
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#e5ebeb] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#647D91] sm:text-[11px]">
            <Sparkles aria-hidden="true" size={13} />
            Kết nối chăm sóc sức khỏe
          </span>
          <h1 className="mt-4 max-w-2xl text-[30px] font-semibold leading-[1.14] tracking-tight text-[#344C5C] sm:text-[40px] lg:text-[48px]">
            Chăm sóc sức khỏe,
            <span className="block font-medium text-[#718896]">
              bắt đầu từ lựa chọn phù hợp.
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-[#7f8b90] sm:text-base sm:leading-7">
            Tìm hiểu chuyên khoa, cơ sở y tế và đội ngũ bác sĩ để chủ động hơn
            trong hành trình chăm sóc sức khỏe của bạn.
          </p>

          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              document.getElementById("specialties")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }}
            className="mt-6 flex flex-col gap-2 sm:mt-7 sm:max-w-[650px] sm:flex-row sm:items-center"
          >
            <label className="patient-soft-inset flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full px-4 sm:h-[54px]">
              <Search
                aria-hidden="true"
                size={19}
                className="shrink-0 text-[#8B969B]"
              />
              <input
                type="search"
                aria-label="Tìm bác sĩ, chuyên khoa hoặc bệnh viện"
                placeholder="Tìm bác sĩ hoặc bệnh viện..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="min-w-0 flex-1 bg-transparent text-sm text-[#30383D] outline-none placeholder:text-[#9aa4a8]"
              />
            </label>
            <button
              type="submit"
              className="patient-soft-raised patient-soft-press inline-flex h-12 items-center justify-center rounded-full px-6 text-sm font-semibold text-[#435d6e] transition hover:bg-[#f5f8f8] sm:h-[54px]"
            >
              Tìm kiếm
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-[#8B969B]">
            <span>Gợi ý:</span>
            {["Tim mạch", "Nhi khoa", "Nội tổng quát"].map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setSearchQuery(suggestion)}
                className="rounded-full border border-[#dce3e4] bg-white/45 px-3 py-1.5 text-[#71838c] transition-colors hover:border-[#c7d2d5] hover:bg-white/75 hover:text-[#344C5C]"
              >
                {suggestion}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#specialties"
              className="patient-soft-raised patient-soft-press inline-flex h-10 items-center justify-center rounded-full px-5 text-xs font-semibold text-[#435d6e] transition hover:bg-[#f5f8f8]"
            >
              Khám phá chuyên khoa
            </a>
            <a
              href="#booking-guide"
              className="inline-flex h-10 items-center justify-center rounded-full px-4 text-xs font-semibold text-[#71838c] transition-colors hover:bg-white/45 hover:text-[#344C5C]"
            >
              Cách đặt lịch
            </a>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-20 hidden size-[360px] rounded-full border border-white/70 bg-[#e7eded]/55 shadow-[inset_5px_5px_15px_rgba(183,195,198,0.16),inset_-5px_-5px_15px_rgba(255,255,255,0.8)] lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-14 top-16 hidden size-32 rounded-full border border-white/65 bg-[#edf2f2]/75 shadow-[7px_7px_18px_rgba(183,195,198,0.22),-7px_-7px_18px_rgba(255,255,255,0.85)] lg:block"
        />
      </section>

      {normalizedQuery && !hasResults && (
        <div
          role="status"
          className="patient-soft-raised mt-7 rounded-2xl px-5 py-6 text-center sm:px-8"
        >
          <p className="text-sm font-semibold text-[#344C5C]">
            Chưa tìm thấy kết quả phù hợp
          </p>
          <p className="mt-1 text-xs leading-5 text-[#8B969B]">
            Hãy thử từ khóa khác như tên bác sĩ, bệnh viện hoặc chuyên khoa.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="mt-3 rounded-full px-3 py-1.5 text-xs font-semibold text-[#647D91] transition-colors hover:bg-white/65"
          >
            Xóa tìm kiếm
          </button>
        </div>
      )}

      {hasResults && (
        <div className="mt-8 space-y-9 sm:mt-10 sm:space-y-12">
          {filteredSpecialties.length > 0 && (
            <SpecialtyGrid
              specialties={filteredSpecialties}
              activeQuery={normalizedQuery}
              onSelect={chooseSpecialty}
            />
          )}
          {filteredHospitals.length > 0 && (
            <FeaturedHospitals
              hospitals={filteredHospitals}
              onSelect={chooseHospital}
            />
          )}
          {filteredDoctors.length > 0 && (
            <FeaturedDoctors doctors={filteredDoctors} />
          )}
        </div>
      )}

      <div className="mt-9 sm:mt-12">
        <BookingGuide />
      </div>
    </div>
  );
}
