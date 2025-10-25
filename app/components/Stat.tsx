'use client';

type Props = { label: string; value: string };

export default function Stat({ label, value }: Props) {
  return (
    <div className="text-center">
      <div className="text-3xl font-bold text-rose-dark">{value}</div>
      <p className="text-[11px] text-ink/60 uppercase tracking-wide">{label}</p>
    </div>
  );
}


