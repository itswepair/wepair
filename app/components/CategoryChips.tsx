"use client";

import React from "react";

/* -------- Types d'entrée -------- */
type SimpleOpt = string;
type RichOpt = { label: string; parent: string };
type ChipOption = SimpleOpt | RichOpt;

type Props = {
  /** Sous-catégories: "Road trip", "Brunch", ...  ou objets { label, parent } */
  options: ChipOption[];
  /** Tableau des sous-catégories sélectionnées (par leur label) */
  selected: string[];
  onChange: (next: string[]) => void;
  className?: string;
  showSelectAll?: boolean;

  /**
   * Mapping facultatif: sous-catégorie -> parent
   * ex: { "Road trip": "wetravel", "Brunch": "welive" }
   */
  parentBySubcat?: Record<string, string>;
};

/* -------- Couleurs par grande catégorie (variables définies dans globals.css) -------- */
const PARENT_COLOR: Record<string, { bg: string; text: string }> = {
  wecare:   { bg: "var(--color-rose-light)", text: "white" },
  welearn:  { bg: "var(--color-bleu-clair)", text: "white" },
  weguide:  { bg: "var(--color-bleu-clair)", text: "white" },
  wetravel: { bg: "var(--color-orange)",     text: "white" },
  welive:   { bg: "var(--color-vert)",       text: "white" },
  wecook:   { bg: "var(--color-rouge)",      text: "white" },
  weshare:  { bg: "var(--color-violet)",     text: "white" },
  wepost:   { bg: "var(--color-violet)",     text: "white" },
  weare:    { bg: "var(--color-gris-bleu)",  text: "white" },
  default:  { bg: "var(--color-gris-bleu)",  text: "white" },
};

/* -------- Utils -------- */
const norm = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

function extractParentFromString(raw: string): { label: string; parent?: string } {
  // Autorise formats: "WeTravel — Road trip", "WeTravel: Road trip", "WeTravel - Road trip"
  const m = raw.split(/[:—-]\s*/);
  if (m.length >= 2) {
    const maybeParent = norm(m[0]);
    const label = raw.slice(raw.indexOf(m[1])).trim();
    if (PARENT_COLOR[maybeParent]) return { label, parent: maybeParent };
  }
  return { label: raw };
}

function resolveLabelAndParent(
  opt: ChipOption,
  parentBySubcat?: Record<string, string>
): { label: string; parent: string } {
  if (typeof opt !== "string") {
    const parent = norm(opt.parent);
    return { label: opt.label, parent: PARENT_COLOR[parent] ? parent : "default" };
  }
  // string simple
  const { label, parent } = extractParentFromString(opt);
  if (parent) return { label, parent };

  const byMap = parentBySubcat?.[opt];
  if (byMap) {
    const p = norm(byMap);
    return { label: opt, parent: PARENT_COLOR[p] ? p : "default" };
  }

  // fallback: pas de parent fourni -> default (gris-bleu)
  return { label: opt, parent: "default" };
}

/* -------- Composant -------- */
export default function CategoryChips({
  options,
  selected,
  onChange,
  className = "",
  showSelectAll = true,
  parentBySubcat,
}: Props) {
  const toggle = (label: string) => {
    if (selected.includes(label)) onChange(selected.filter((s) => s !== label));
    else onChange([...selected, label]);
  };
  const selectAll = () =>
    onChange(
      options.map((o) => (typeof o === "string" ? extractParentFromString(o).label : o.label))
    );
  const selectNone = () => onChange([]);

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {showSelectAll && (
        <>
          <button
            onClick={selectAll}
            className="text-[11px] px-2 py-1 rounded-full border border-ink/10 bg-beige text-ink/70 hover:text-ink hover:bg-beige/80 transition"
            title="Tout sélectionner"
            type="button"
          >
            Tous
          </button>
          <button
            onClick={selectNone}
            className="text-[11px] px-2 py-1 rounded-full border border-ink/10 bg-beige text-ink/70 hover:text-ink hover:bg-beige/80 transition"
            title="Effacer la sélection"
            type="button"
          >
            Aucun
          </button>
          <span className="mx-1 text-ink/30 select-none">|</span>
        </>
      )}

      {options.map((opt) => {
        const { label, parent } = resolveLabelAndParent(opt, parentBySubcat);
        const palette = PARENT_COLOR[parent] ?? PARENT_COLOR.default;
        const active = selected.includes(label);

        return (
          <button
            key={`${parent}|${label}`}
            type="button"
            onClick={() => toggle(label)}
            className="text-[11px] px-3 py-1 rounded-full border transition focus:outline-none focus:ring-2 focus:ring-ink/10"
            style={{
              backgroundColor: palette.bg, // ✅ couleur de la GRANDE catégorie
              color: palette.text,
              opacity: active ? 1 : 0.9,
              borderColor: active ? "transparent" : "rgba(0,0,0,0.06)",
              boxShadow: active ? "0 0 0 2px rgba(255,255,255,0.6)" : "none",
            }}
            title={label}
            aria-pressed={active}
          >
            {label /* ✅ nom de la SOUS-catégorie */}
          </button>
        );
      })}
    </div>
  );
}
