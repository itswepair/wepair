"use client";

import CountUp from "./CountUp";

export default function KPI({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <div className="text-3xl font-bold text-rose-dark">
        <CountUp value={value} />
      </div>
      <p className="text-[11px] text-rose-dark/60 uppercase tracking-wide">{label}</p>
    </div>
  );
}
