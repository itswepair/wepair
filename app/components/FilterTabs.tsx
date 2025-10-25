"use client";
type Props = {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  className?: string;
};
export default function FilterTabs({ options, value, onChange, className="" }: Props) {
  return (
    <div className={`flex flex-wrap gap-2 justify-center ${className}`}>
      {options.map(opt => {
        const active = opt === value;
        return (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`px-3 py-1.5 text-xs md:text-sm rounded-full border transition
              ${active ? "bg-rose-600 text-white border-rose-600" : "bg-beige text-ink/80 border-beige hover:border-rose-300"}
            `}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
