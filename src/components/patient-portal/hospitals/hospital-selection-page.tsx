"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CircleCheck,
  HeartPulse,
  MapPin,
  Search,
} from "lucide-react";
import { usePatientPortalSearch } from "@/components/patient-portal/patient-portal-search-context";
import {
  hospitalFacilityTypes,
  mockHospitals,
  type MockHospital,
} from "@/lib/mock-data/hospitals";
import { HospitalCard } from "@/components/patient-portal/hospitals/hospital-card";
import { HospitalDetailDrawer } from "@/components/patient-portal/hospitals/hospital-detail-drawer";
import { HospitalFilters } from "@/components/patient-portal/hospitals/hospital-filters";

function normalizeSearchText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase("vi");
}

function uniqueSorted(values: string[]) {
  return [...new Set(values)].sort((first, second) =>
    first.localeCompare(second, "vi"),
  );
}

export function HospitalSelectionPage() {
  const router = useRouter();
  const { searchQuery, setSearchQuery } = usePatientPortalSearch();
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [facilityType, setFacilityType] = useState("");
  const [selectedHospital, setSelectedHospital] =
    useState<MockHospital | null>(null);
  const [detailHospital, setDetailHospital] = useState<MockHospital | null>(
    null,
  );

  const provinces = useMemo(
    () => uniqueSorted(mockHospitals.map((hospital) => hospital.province)),
    [],
  );
  const districts = useMemo(
    () =>
      uniqueSorted(
        mockHospitals
          .filter((hospital) => !province || hospital.province === province)
          .map((hospital) => hospital.district),
      ),
    [province],
  );
  const specialties = useMemo(
    () =>
      uniqueSorted(mockHospitals.flatMap((hospital) => hospital.specialties)),
    [],
  );

  const filteredHospitals = useMemo(() => {
    const query = normalizeSearchText(searchQuery.trim());

    return mockHospitals.filter((hospital) => {
      const searchableContent = normalizeSearchText(
        [
          hospital.name,
          hospital.address,
          hospital.province,
          hospital.district,
          hospital.description,
          hospital.facilityType,
          ...hospital.specialties,
          ...hospital.services,
        ].join(" "),
      );

      return (
        (!query || searchableContent.includes(query)) &&
        (!province || hospital.province === province) &&
        (!district || hospital.district === district) &&
        (!specialty || hospital.specialties.includes(specialty)) &&
        (!facilityType || hospital.facilityType === facilityType)
      );
    });
  }, [district, facilityType, province, searchQuery, specialty]);

  const hasActiveFilters = Boolean(
    searchQuery || province || district || specialty || facilityType,
  );

  function resetFilters() {
    setSearchQuery("");
    setProvince("");
    setDistrict("");
    setSpecialty("");
    setFacilityType("");
  }

  function selectHospital(hospital: MockHospital) {
    sessionStorage.setItem(
      "queuecare-selected-hospital",
      JSON.stringify({ hospitalId: hospital.id }),
    );
    setSelectedHospital(hospital);
    setDetailHospital(null);
    router.push("/patient-portal/booking");
  }

  function chooseAnotherHospital() {
    setSelectedHospital(null);
    setDetailHospital(null);
  }

  return (
    <div className="px-4 pb-8 pt-6 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10">
      <section className="relative overflow-hidden rounded-[26px] border border-[var(--patient-border)] bg-[linear-gradient(135deg,var(--patient-soft-blue)_0%,var(--patient-mint)_100%)] px-5 py-7 shadow-[inset_2px_2px_8px_rgba(164,183,187,0.16),inset_-2px_-2px_8px_rgba(255,255,255,0.82)] sm:rounded-[28px] sm:px-8 sm:py-9 lg:px-10 lg:py-10">
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-[var(--patient-mint)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--patient-primary)] sm:text-[11px]">
            <Building2 aria-hidden="true" size={14} />
            Bước đầu tiên · Chọn cơ sở y tế
          </span>
          <h1 className="mt-4 text-[28px] font-semibold leading-tight tracking-tight text-[var(--patient-deep-teal)] sm:text-4xl lg:text-[42px]">
            Chào mừng bạn đến với QUEUECARE
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#617780] sm:text-base sm:leading-7">
            Vui lòng chọn bệnh viện hoặc cơ sở y tế để bắt đầu hành trình chăm
            sóc sức khỏe.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="patient-soft-raised-sm inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-medium text-[#405B65]">
              <MapPin aria-hidden="true" size={13} />
              {mockHospitals.length} cơ sở minh họa
            </span>
            <span className="rounded-full border border-[var(--patient-border)] bg-white/55 px-3 py-1.5 text-[10px] text-[#617780]">
              Màn hình tham khảo · chưa yêu cầu đăng nhập
            </span>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-16 hidden size-[280px] items-center justify-center rounded-full border border-white/80 bg-white/35 shadow-[inset_5px_5px_15px_rgba(164,183,187,0.12),inset_-5px_-5px_15px_rgba(255,255,255,0.8)] lg:flex"
        >
          <div className="patient-soft-raised-sm flex size-24 items-center justify-center rounded-[32px] bg-[var(--patient-surface)] text-[var(--patient-primary)]">
            <HeartPulse aria-hidden="true" size={46} strokeWidth={1.7} />
          </div>
        </div>
      </section>

      {selectedHospital ? (
        <section
          id="hospital-selection-result"
          aria-labelledby="hospital-selection-title"
          className="patient-soft-raised mt-6 rounded-[24px] p-5 sm:mt-8 sm:rounded-[28px] sm:p-7 lg:p-9"
        >
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-3 rounded-[18px] border border-[var(--patient-border)] bg-[var(--patient-mint)] p-4 sm:items-center"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/70 text-[var(--patient-success)]">
              <CircleCheck aria-hidden="true" size={21} />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--patient-deep-teal)]">
                Đã chọn bệnh viện thành công
              </p>
              <p className="mt-1 text-xs leading-5 text-[#617780]">
                {selectedHospital.name} đã được lưu trong state của phiên giao
                diện này.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
            <div className="patient-soft-inset rounded-[20px] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="patient-soft-raised-sm flex size-11 shrink-0 items-center justify-center rounded-[15px] text-[var(--patient-primary)]">
                  <Building2 aria-hidden="true" size={20} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--patient-primary)]">
                    CƠ SỞ ĐÃ CHỌN · MINH HỌA
                  </p>
                  <h2 className="mt-1 text-base font-semibold leading-6 text-[var(--patient-deep-teal)] sm:text-lg">
                    {selectedHospital.name}
                  </h2>
                </div>
              </div>
              <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-[#617780]">
                <MapPin
                  aria-hidden="true"
                  size={14}
                  className="mt-0.5 shrink-0"
                />
                {selectedHospital.address}, {selectedHospital.district},{" "}
                {selectedHospital.province}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {selectedHospital.specialties.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-[var(--patient-border)] bg-[var(--patient-soft-blue)] px-2.5 py-1 text-[10px] text-[var(--patient-deep-teal)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setDetailHospital(selectedHospital)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-semibold text-[var(--patient-primary)] transition hover:bg-[var(--patient-mint)]"
              >
                Xem lại thông tin
                <ArrowRight aria-hidden="true" size={13} />
              </button>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[var(--patient-primary)]">
                BƯỚC TIẾP THEO
              </p>
              <h2
                id="hospital-selection-title"
                className="mt-2 text-xl font-semibold leading-7 text-[var(--patient-deep-teal)] sm:text-2xl"
              >
                Chọn chuyên khoa hoặc bác sĩ
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#617780]">
                Bệnh viện đã chọn. Giao diện chọn chuyên khoa hoặc bác sĩ sẽ
                được triển khai ở bước tiếp theo; lựa chọn hiện chưa được gửi
                đến máy chủ.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[var(--patient-mint)] px-3 py-2 text-[10px] font-medium text-[var(--patient-deep-teal)]">
                  <Check aria-hidden="true" size={13} className="text-[var(--patient-success)]" />
                  1. Chọn bệnh viện
                </span>
                <ArrowRight
                  aria-hidden="true"
                  size={14}
                  className="text-[var(--patient-border)]"
                />
                <span className="rounded-full border border-[var(--patient-border)] bg-white/55 px-3 py-2 text-[10px] font-medium text-[var(--patient-secondary-text)]">
                  2. Chuyên khoa / bác sĩ
                </span>
              </div>
              <button
                type="button"
                onClick={chooseAnotherHospital}
                className="patient-soft-press mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold text-[var(--patient-primary)] transition hover:bg-[var(--patient-mint)]"
              >
                <ArrowLeft aria-hidden="true" size={14} />
                Chọn bệnh viện khác
              </button>
            </div>
          </div>
        </section>
      ) : (
        <>
          <div className="mt-6 sm:mt-8">
            <HospitalFilters
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              province={province}
              onProvinceChange={(value) => {
                setProvince(value);
                setDistrict("");
              }}
              district={district}
              onDistrictChange={setDistrict}
              specialty={specialty}
              onSpecialtyChange={setSpecialty}
              facilityType={facilityType}
              onFacilityTypeChange={setFacilityType}
              provinces={provinces}
              districts={districts}
              specialties={specialties}
              facilityTypes={hospitalFacilityTypes}
              hasActiveFilters={hasActiveFilters}
              onReset={resetFilters}
            />
          </div>

          <section id="hospital-list" className="mt-8 scroll-mt-6 sm:mt-10">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[var(--patient-primary)]">
                  KHÁM PHÁ CƠ SỞ Y TẾ
                </p>
                <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--patient-deep-teal)] sm:text-2xl">
                  Bệnh viện và cơ sở y tế
                </h2>
                <p className="mt-1 text-xs leading-5 text-[#617780] sm:text-sm">
                  Thông tin, hình ảnh và dịch vụ dưới đây chỉ dùng minh họa giao
                  diện.
                </p>
              </div>
              <span
                aria-live="polite"
                className="patient-soft-raised-sm rounded-full px-3 py-1.5 text-[10px] font-medium text-[var(--patient-deep-teal)]"
              >
                {filteredHospitals.length} / {mockHospitals.length} cơ sở
              </span>
            </div>

            {filteredHospitals.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 2xl:grid-cols-3">
                {filteredHospitals.map((hospital) => (
                  <HospitalCard
                    key={hospital.id}
                    hospital={hospital}
                    onViewDetails={setDetailHospital}
                    onSelect={selectHospital}
                  />
                ))}
              </div>
            ) : (
              <div
                role="status"
                className="patient-soft-raised rounded-[22px] px-5 py-10 text-center sm:px-8"
              >
                <span className="patient-soft-inset mx-auto flex size-12 items-center justify-center rounded-full text-[var(--patient-primary)]">
                  <Search aria-hidden="true" size={19} />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-[var(--patient-deep-teal)]">
                  Không tìm thấy cơ sở phù hợp
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[#617780]">
                  Thử thay đổi từ khóa hoặc bộ lọc để xem thêm các cơ sở minh
                  họa.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="patient-soft-press mt-4 inline-flex h-9 items-center justify-center rounded-full bg-[var(--patient-primary)] px-4 text-xs font-semibold text-white transition hover:bg-[var(--patient-primary-hover)]"
                >
                  Xóa bộ lọc
                </button>
              </div>
            )}
          </section>
        </>
      )}

      <p className="mt-6 flex items-start gap-2 rounded-2xl border border-[var(--patient-border)] bg-[var(--patient-soft-blue)]/45 px-4 py-3 text-[10px] leading-5 text-[var(--patient-secondary-text)]">
        <MapPin
          aria-hidden="true"
          size={13}
          className="mt-0.5 shrink-0 text-[var(--patient-primary)]"
        />
        Tên cơ sở, địa chỉ, dịch vụ, ảnh và thông tin liên hệ trên trang này đều
        là dữ liệu minh họa, không đại diện cho bệnh viện thực tế.
      </p>

      <HospitalDetailDrawer
        hospital={detailHospital}
        onClose={() => setDetailHospital(null)}
        onSelect={selectHospital}
      />
    </div>
  );
}
