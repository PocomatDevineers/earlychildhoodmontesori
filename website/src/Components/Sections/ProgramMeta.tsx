export function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#8a93a8]">
        {label}
      </dt>
      <dd className="m-0 text-[13px] font-semibold leading-snug text-brand-ink">{value}</dd>
    </div>
  );
}