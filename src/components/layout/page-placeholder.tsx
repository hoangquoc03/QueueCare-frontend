type PagePlaceholderProps = {
  title: string;
  description: string;
};

export function PagePlaceholder({
  title,
  description,
}: PagePlaceholderProps) {
  return (
    <section className="rounded-2xl border border-white/80 bg-white p-6 shadow-[0_8px_24px_rgba(37,42,58,0.05)] sm:p-8">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
        QUEUECARE · KHÔNG GIAN QUẢN TRỊ
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-secondary sm:text-[15px]">
        {description}
      </p>
    </section>
  );
}
