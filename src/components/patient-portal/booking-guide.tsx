import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  Search,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Chọn chuyên khoa",
    description:
      "Bắt đầu bằng nhu cầu chăm sóc sức khỏe hoặc lĩnh vực bạn muốn tìm hiểu.",
    icon: Search,
  },
  {
    number: "02",
    title: "Tìm cơ sở và bác sĩ",
    description:
      "Tham khảo thông tin chuyên môn, địa điểm và thời gian dự kiến.",
    icon: Building2,
  },
  {
    number: "03",
    title: "Xác nhận lịch khám",
    description:
      "Liên hệ trực tiếp cơ sở y tế để được hướng dẫn và xác nhận lịch.",
    icon: ClipboardCheck,
  },
];

export function BookingGuide() {
  return (
    <section
      id="booking-guide"
      className="scroll-mt-6 rounded-[26px] border border-white/80 bg-[#edf1f1] px-5 py-6 shadow-[inset_2px_2px_7px_rgba(183,195,198,0.2),inset_-2px_-2px_7px_rgba(255,255,255,0.8)] sm:px-7 sm:py-8 lg:px-9"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#82949b]">
            ĐỒNG HÀNH CÙNG BẠN
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[#344C5C] sm:text-2xl">
            Hướng dẫn tìm lịch khám
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#8B969B] sm:text-sm">
            Ba bước đơn giản để chuẩn bị cho lần thăm khám tiếp theo.
          </p>
        </div>
        <a
          href="#specialties"
          className="inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#e7eded] px-4 text-xs font-semibold text-[#526c7c] transition-colors hover:bg-white/70 sm:self-auto"
        >
          Bắt đầu khám phá
          <ArrowRight aria-hidden="true" size={14} />
        </a>
      </div>

      <ol className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <li
              key={step.number}
              className="patient-soft-raised-sm rounded-[18px] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-[0.12em] text-[#9aa6aa]">
                  BƯỚC {step.number}
                </span>
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#e7eded] text-[#718896]">
                  <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
                </span>
              </div>
              <h3 className="mt-3 text-sm font-semibold text-[#415762]">
                {step.title}
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-[#89959a]">
                {step.description}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
