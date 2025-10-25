"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";

export type CalendarEvent = {
  slug: string;
  title: string;
  date: string;       // ISO ex: "2025-11-24"
  category?: string;  // ex: "Concert", "Festival", "National"
  state?: string;     // ex: "California"
  city?: string;      // ex: "San Francisco"
  image?: string;     // URL image vignette
};

// interne : on ajoute _date pour la logique, sans polluer CalendarEvent
type DatedEvent = CalendarEvent & { _date: Date };

export type CategoryColor = {
  bg: string;      // ex: "bg-[#7E9EBE99]"
  text: string;    // ex: "text-ink"
  ring: string;    // ex: "ring-[#7E9EBE33]"
  border: string;  // ex: "border-[#7E9EBE66]"
};

export type WeLiveCalendarProps = {
  events: CalendarEvent[];
  startOn?: "monday" | "sunday";
  maxCardsPerDay?: number;
  /** Couleurs par catégorie (sinon DEFAULT_COLORS) */
  categoryColors?: Record<string, CategoryColor>;
};

/* =========================
   Dates helpers
========================= */
function normalizeDate(d: Date) {
  const nd = new Date(d);
  nd.setHours(0, 0, 0, 0);
  return nd;
}
function addDays(d: Date, days: number) {
  const nd = new Date(d);
  nd.setDate(nd.getDate() + days);
  return nd;
}
function startOfWeek(d: Date, startOn: "monday" | "sunday") {
  const day = d.getDay(); // 0=Sun ... 6=Sat
  const shift = startOn === "monday" ? (day === 0 ? 6 : day - 1) : day;
  return addDays(normalizeDate(d), -shift);
}
function endOfWeek(d: Date, startOn: "monday" | "sunday") {
  const sow = startOfWeek(d, startOn);
  return addDays(sow, 6);
}
function startOfMonth(d: Date) {
  return normalizeDate(new Date(d.getFullYear(), d.getMonth(), 1));
}
function endOfMonth(d: Date) {
  return normalizeDate(new Date(d.getFullYear(), d.getMonth() + 1, 0));
}
function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
function isoKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

/* =========================
   Catégories & couleurs
========================= */
// Palette hex "source"
const COLOR_HEX: Record<string, string> = {
  concert:  "#7E9EBE",
  festival: "#D9A66A",
  fete:     "#D3839A",
  sport:    "#835DA0",
  culture:  "#6AB399",
  national: "#B96E6E",
  default:  "#6B7280",
};

// Convertit #RRGGBB -> {r,g,b}
function hexToRGB(hex: string) {
  const m = hex.replace("#","").match(/^([a-f0-9]{2})([a-f0-9]{2})([a-f0-9]{2})$/i);
  if (!m) return { r: 0, g: 0, b: 0 };
  return { r: parseInt(m[1],16), g: parseInt(m[2],16), b: parseInt(m[3],16) };
}
function rgba(hex: string, alpha: number) {
  const { r, g, b } = hexToRGB(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Styles calculés pour une catégorie
function getInlineStyles(cat?: string) {
  const key = catKey(cat);
  const hex = COLOR_HEX[key] ?? COLOR_HEX.default;
  return {
    bg: rgba(hex, 0.60),       // fond 60%
    border: rgba(hex, 0.40),   // bordure 40%
    ring: rgba(hex, 0.30),     // halo 30%
    textOnPastel: "var(--color-ink, #222222)", // ton "ink"
    textOnDark:   "#ffffff",
  };
}

function catKey(raw?: string) {
  return (raw ?? "default")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, ""); // ex: "fête" -> "fete"
}

// Palette douce (hex + 60% = suffixe 99)
const DEFAULT_COLORS: Record<string, CategoryColor> = {
  concert:  { bg: "bg-cal-concert-60",  text: "text-ink",   ring: "ring-cal-concert-30",  border: "border-cal-concert-40" },
  festival: { bg: "bg-cal-festival-60", text: "text-ink",   ring: "ring-cal-festival-30", border: "border-cal-festival-40" },
  fete:     { bg: "bg-cal-fete-60",     text: "text-ink",   ring: "ring-cal-fete-30",     border: "border-cal-fete-40" },
  sport:    { bg: "bg-cal-sport-60",    text: "text-ink",   ring: "ring-cal-sport-30",    border: "border-cal-sport-40" },
  culture:  { bg: "bg-cal-culture-60",  text: "text-ink",   ring: "ring-cal-culture-30",  border: "border-cal-culture-40" },
  national: { bg: "bg-cal-national-60", text: "text-ink",   ring: "ring-cal-national-30", border: "border-cal-national-40" },
  art:      { bg: "bg-cal-art-60",      text: "text-ink",   ring: "ring-cal-art-30",      border: "border-cal-art-40" },
  default:  { bg: "bg-cal-default-60",  text: "text-white", ring: "ring-cal-default-20",  border: "border-cal-default-40" },
};




function getColorsFor(cat?: string, custom?: Record<string, CategoryColor>): CategoryColor {
  const k = catKey(cat);
  const base = custom ?? DEFAULT_COLORS;
  return base[k] ?? base.default;
}

/* =========================
   Composant
========================= */
export default function WeLiveCalendar({
  events,
  startOn = "monday",
  maxCardsPerDay = 2,
  categoryColors,
}: WeLiveCalendarProps) {
  const today = useMemo(() => normalizeDate(new Date()), []);
  const [viewDate, setViewDate] = useState<Date>(() => startOfMonth(today));

  // Toutes les catégories disponibles (déduites des events)
  const allCategories = useMemo(() => {
    const set = new Set<string>();
    events.forEach((e) => e.category && set.add(e.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [events]);

  // Sélection multi-cat via bulles (par défaut: tout sélectionné)
  const [selectedCats, setSelectedCats] = useState<string[]>(allCategories);
  useEffect(() => {
    if (selectedCats.length === 0) {
      setSelectedCats(allCategories);
    } else {
      setSelectedCats((prev) => prev.filter((c) => allCategories.includes(c)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allCategories]);

  const toggleCat = (c: string) => {
    setSelectedCats((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };
  const selectAll = () => setSelectedCats(allCategories);
  const selectNone = () => setSelectedCats([]);

  // Navigation mois précédent / suivant
  const prevMonth = () =>
    setViewDate((d) => startOfMonth(new Date(d.getFullYear(), d.getMonth() - 1, 1)));
  const nextMonth = () =>
    setViewDate((d) => startOfMonth(new Date(d.getFullYear(), d.getMonth() + 1, 1)));

  // Bornes + grille
  const monthStart = useMemo(() => startOfMonth(viewDate), [viewDate]);
  const monthEnd   = useMemo(() => endOfMonth(viewDate), [viewDate]);
  const gridStart  = useMemo(() => startOfWeek(monthStart, startOn), [monthStart, startOn]);
  const gridEnd    = useMemo(() => endOfWeek(monthEnd, startOn), [monthEnd, startOn]);

  const cells: Date[] = useMemo(() => {
    const arr: Date[] = [];
    for (let d = new Date(gridStart); d <= gridEnd; d = addDays(d, 1)) arr.push(new Date(d));
    return arr;
  }, [gridStart, gridEnd]);

  // Filtrage par date + catégories sélectionnées
  const monthEvents: DatedEvent[] = useMemo(() => {
    return events
      .map((ev) => ({ ...(ev as CalendarEvent), _date: normalizeDate(new Date(ev.date)) }))
      .filter((ev) => ev._date >= gridStart && ev._date <= gridEnd)
      .filter((ev) => {
        if (selectedCats.length === 0) return true; // fallback: tout
        if (!ev.category) return true;
        return selectedCats.includes(ev.category);
      })
      .sort((a, b) => a._date.getTime() - b._date.getTime());
  }, [events, gridStart, gridEnd, selectedCats]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, DatedEvent[]>();
    for (const ev of monthEvents) {
      const key = isoKey(ev._date);
      const list = map.get(key) ?? [];
      list.push(ev);
      map.set(key, list);
    }
    return map;
  }, [monthEvents]);

  const weekDays =
    startOn === "monday"
      ? ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]
      : ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

  const visibleCats = useMemo(() => {
    const set = new Set<string>();
    monthEvents.forEach((e) => e.category && set.add(e.category));
    return Array.from(set);
  }, [monthEvents]);

  const title = monthStart.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

  return (
    <div className="space-y-4">
      {/* Navigation mois */}
      <div className="relative flex items-center justify-center">
        {/* Flèche gauche */}
        <button
          onClick={prevMonth}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 rounded-full border border-ink/15 bg-beige px-3 py-2 text-sm font-medium text-rose-dark hover:bg-rose-light transition"
          aria-label="Mois précédent"
        >
          ‹
        </button>

        <h4 className="text-xl font-bold text-rose-dark capitalize">{title}</h4>

        {/* Flèche droite */}
        <button
          onClick={nextMonth}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 rounded-full border border-ink/15 bg-beige px-3 py-2 text-sm font-medium text-rose-dark hover:bg-rose-light transition"
          aria-label="Mois suivant"
        >
          ›
        </button>
      </div>

      {/* BULLes de catégories (multi-sélection) */}
      {allCategories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-wide text-ink-500 mr-1">
            Catégories :
          </span>

          {/* Tous / Aucun (sans bordure) */}
          <button
            onClick={selectAll}
            className="text-xs px-2 py-1 rounded-full bg-beige text-ink/70 hover:text-ink hover:bg-rose-light/20 transition"
            title="Tout sélectionner"
          >
            Tous
          </button>
          <button
            onClick={selectNone}
            className="text-xs px-2 py-1 rounded-full bg-beige text-ink/70 hover:text-ink hover:bg-rose-light/20 transition"
            title="Effacer la sélection"
          >
            Aucun
          </button>

          {/* Catégories */}
            {allCategories.map((c) => {
                const selected = selectedCats.includes(c);
                const sty = getInlineStyles(c);

                return (
                    <button
                        key={c}
                        onClick={() => toggleCat(c)}
                        className={[
                            "text-xs px-3 py-1 rounded-full transition border",
                            selected ? "ring-2" : ""
                        ].join(" ")}
                        style={{
                            backgroundColor: selected ? sty.bg : "var(--color-beige, #F5F2EC)",
                            color: selected ? sty.textOnPastel : "color-mix(in srgb, var(--color-ink, #222) 70%, transparent)",
                            borderColor: selected ? sty.border : "color-mix(in srgb, var(--color-ink, #222) 20%, transparent)",
                            // équivalent ring color
                            boxShadow: selected ? `0 0 0 2px ${sty.ring}` : undefined,
                        }}
                        title={selected ? "Cliquer pour masquer" : "Cliquer pour afficher"}
                        >
                        {c}
                    </button>
                );
            })}
        </div>
      )}

      {/* En-tête jours */}
      <div className="grid grid-cols-7 gap-2 text-[11px] uppercase tracking-wide text-ink-500">
        {weekDays.map((wd) => (
          <div key={wd} className="text-center">{wd}</div>
        ))}
      </div>

      {/* Grille du mois */}
      <div className="grid grid-cols-7 gap-2">
        {cells.map((day) => {
          const key = isoKey(day);
          const inThisMonth =
            day.getMonth() === monthStart.getMonth() &&
            day.getFullYear() === monthStart.getFullYear();
          const dayEvents = eventsByDay.get(key) ?? [];
          const more = Math.max(0, dayEvents.length - maxCardsPerDay);

          return (
            <div
              key={key}
              className={[
                "min-h-32 border rounded-xl p-2 flex flex-col gap-2 bg-beige",
                inThisMonth ? "border-rose-dark/50" : "border-ink/50 opacity-60 bg-beige",
                isSameDay(day, today) ? "ring-2 ring-rose-dark/40" : "",
              ].join(" ")}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink/80">{day.getDate()}</span>
                {isSameDay(day, today) && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-rose-dark text-white">
                    Aujourd’hui
                  </span>
                )}
              </div>

              <div className="space-y-1">
                {dayEvents.slice(0, maxCardsPerDay).map((ev) => {
                  const colors = getColorsFor(ev.category, categoryColors);
                  const sty = getInlineStyles(ev.category);
                  return (
                    <Link
                        key={ev.slug}
                        href={`/event/${ev.slug}`}
                        className="relative block rounded-lg shadow-sm hover:shadow-md transition p-2 min-h-[90px] border"
                        style={{
                            backgroundColor: sty.bg,
                            borderColor: sty.border,
                            // halo façon "ring-2" sans Tailwind ring:
                            boxShadow: `0 0 0 2px ${sty.ring}`,
                        }}
                    >
                        {/* Bulle catégorie — haut gauche */}
                        <div
                            className="absolute top-1 left-1 px-1 py-[1px] rounded-full text-[9px] font-medium tracking-wide border backdrop-blur-[1px]"
                            style={{
                            color: sty.textOnPastel,
                            borderColor: sty.border,
                            backgroundColor: "transparent",
                            }}
                        >
                            {ev.category || "Évènement"}
                        </div>

                        {/* Contenu bas : titre + ville/état */}
                        <div className="absolute left-2 right-2 bottom-2">
                            <div className="text-[12px] font-medium leading-snug line-clamp-2"
                                style={{ color: sty.textOnPastel }}>
                            {ev.title}
                            </div>
                            {((ev.city ?? "") || (ev.state ?? "")) && (
                            <div className="text-[10px] leading-none text-left"
                                style={{ color: "color-mix(in srgb, var(--color-ink, #222) 80%, transparent)" }}>
                                {ev.city && ev.state ? `${ev.city}, ${ev.state}` : (ev.city || ev.state)}
                            </div>
                            )}
                        </div>
                    </Link>
                  );
                })}
                {more > 0 && (
                  <Link
                    href={`/events?date=${key}`}
                    className="block text-[11px] text-rose-dark hover:text-rose-900"
                  >
                    +{more} autre(s)
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Légende des catégories visibles (après filtre) */}
      {visibleCats.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] uppercase tracking-wide text-ink-500 mr-1">
            Catégories visibles :
          </span>
          {visibleCats.map((c) => {
            const sty = getInlineStyles(c);
            return (
                <span
                key={c}
                className="text-[11px] px-2 py-0.5 rounded-full border"
                style={{
                    backgroundColor: sty.bg,
                    color: sty.textOnPastel,
                    borderColor: sty.border,
                }}
                >
                {c}
                </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
