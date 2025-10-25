"use client";

import React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { articles } from "../data/articles";
import ArticleCarousel from "../components/ArticleCarousel";
import CategoryChips from "../components/CategoryChips";
import PhotoPost from "../components/PhotoPost";
import MapUSA from "../components/MapUSA";
import { toCarouselItems } from "../utils/toCarouselItems";

/* =========================
   Helpers
   ========================= */
const norm = (s?: string) =>
  (s ?? "")
    .toString()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase();

const isWeTravel = (a: any) => {
  const cat = norm(a?.category ?? a?.section ?? a?.we);
  return cat === "wetravel" || cat === "voyages" || cat === "travel" || cat === "trip";
};

const getTags = (a: any): string[] => {
  const pool: any[] = [];
  if (Array.isArray(a?.subcats)) pool.push(...a.subcats);
  if (Array.isArray(a?.categories)) pool.push(...a.categories);
  if (Array.isArray(a?.tags)) pool.push(...a.tags);
  if (a?.subcategory) pool.push(a.subcategory);
  if (a?.tag) pool.push(a.tag);
  return pool
    .filter(Boolean)
    .map((x) => x.toString().trim())
    .filter((x, i, arr) => arr.indexOf(x) === i);
};

const getArticleStates = (a: any): string[] => {
  const out: string[] = [];
  if (typeof a?.state === "string") out.push(a.state);
  if (Array.isArray(a?.destinations)) out.push(...a.destinations);
  return out.map((s) => s.toString().trim()).filter(Boolean);
};

/* =========================
   Données base
   ========================= */
const ALL_TRAVEL = articles.filter(isWeTravel);

/* =========================
   Filtres
   ========================= */
const DURATIONS = ["1 jour", "1 week-end", "1 semaine", "1 mois"] as const;
type DurationKey = typeof DURATIONS[number];

const CATEGORIES = ["nature", "villes", "food", "plages", "roadtrips"] as const;
type CatKey = typeof CATEGORIES[number];

// match duration: on cherche ces libellés dans tags / subcats / etc.
const matchDuration = (a: any, dur: DurationKey) => {
  const hay = [getTags(a), a?.title, a?.excerpt, a?.description]
    .flat()
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  const map: Record<DurationKey, string[]> = {
    "1 jour": ["1 jour", "day trip", "24h", "24 h", "one day"],
    "1 week-end": ["week-end", "weekend", "2 jours", "48h", "48 h"],
    "1 semaine": ["1 semaine", "7 jours", "7j", "seven days", "one week"],
    "1 mois": ["1 mois", "30 jours", "30j", "one month"],
  };
  return map[dur].some((kw) => hay.includes(kw));
};

// match category: simple inclusion
const matchCategory = (a: any, cat: CatKey) => {
  const tags = getTags(a).map(norm);
  const map: Record<CatKey, string[]> = {
    nature: ["nature", "parc", "hiking", "randonnée", "national park", "outdoor"],
    villes: ["ville", "city", "urbain", "centre-ville", "downtown", "quartier"],
    food: ["food", "restaurant", "café", "coffee", "brunch", "eat", "cuisine"],
    plages: ["plage", "beach", "océan", "sea", "mer", "coast"],
    roadtrips: ["road trip", "roadtrip", "route", "drive", "itinéraire"],
  };
  return tags.some((t) => map[cat].some((kw) => t.includes(norm(kw))));
};

/* =========================
   Tri
   ========================= */
type SortMode = "date" | "popular";
const sortByMode = (arr: any[], mode: SortMode) => {
  if (mode === "popular") return [...arr].sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
  return [...arr].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
};

/* =========================
   Travel Buddy — Démo
   ========================= */
type Buddy = {
  id: string;
  name: string;
  avatar: string;
  dates: { from: string; to: string };
  states: string[];
  tags: string[];
};
const BUDDIES: Buddy[] = [
  {
    id: "b1",
    name: "Lina",
    avatar: "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?q=80&w=400&auto=format&fit=crop",
    dates: { from: "2025-11-05", to: "2025-11-10" },
    states: ["New York", "Massachusetts"],
    tags: ["villes", "food", "musées"],
  },
  {
    id: "b2",
    name: "Mehdi",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop",
    dates: { from: "2025-11-22", to: "2025-11-30" },
    states: ["California"],
    tags: ["roadtrips", "plages", "nature"],
  },
  {
    id: "b3",
    name: "Sofia",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=400&auto=format&fit=crop",
    dates: { from: "2025-12-12", to: "2025-12-20" },
    states: ["Florida", "Georgia"],
    tags: ["plages", "villes"],
  },
];

/* =========================
   Page
   ========================= */
export default function WeTravelPage() {
  const router = useRouter();
  const params = useSearchParams();

  // Deep-links init
  const durationParam = decodeURIComponent(params.get("duration") ?? "").toLowerCase();
  const catParam = decodeURIComponent(params.get("cat") ?? "").toLowerCase();
  const stateParam = decodeURIComponent(params.get("state") ?? "");

  const [sort, setSort] = React.useState<SortMode>("date");
  const [activeState, setActiveState] = React.useState<string>(stateParam || "All");

  // Filtres (chips multiselect)
  const [durations, setDurations] = React.useState<string[]>(
    DURATIONS.filter((d) => !durationParam || norm(d) === durationParam)
  );
  const [cats, setCats] = React.useState<string[]>(
    CATEGORIES.filter((c) => !catParam || norm(c) === catParam)
  );

  // Met à jour l’URL à chaque changement de filtres
  React.useEffect(() => {
    const url = new URL(window.location.href);
    durations.length === 1
      ? url.searchParams.set("duration", norm(durations[0]))
      : url.searchParams.delete("duration");
    cats.length === 1 ? url.searchParams.set("cat", norm(cats[0])) : url.searchParams.delete("cat");
    activeState && activeState !== "All"
      ? url.searchParams.set("state", activeState)
      : url.searchParams.delete("state");
    router.replace(url.toString());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durations, cats, activeState]);

  // Filtrage des articles voyages
  const filtered = React.useMemo(() => {
    let list = ALL_TRAVEL;
    if (durations.length) {
      list = list.filter((a) => durations.some((d) => matchDuration(a, d as DurationKey)));
    }
    if (cats.length) {
      list = list.filter((a) => cats.some((c) => matchCategory(a, c as CatKey)));
    }
    if (activeState !== "All") {
      list = list.filter((a) => getArticleStates(a).some((s) => s === activeState));
    }
    return sortByMode(list, sort);
  }, [durations, cats, activeState, sort]);

  // États présents dans la sélection (pour assombrir sur la carte)
  const highlightedStates = React.useMemo(() => {
    const set = new Set<string>();
    for (const a of ALL_TRAVEL) {
      // on ne surligne que ceux qui matchent les filtres (sans tenir compte de l’état actif)
      const okDur = durations.length ? durations.some((d) => matchDuration(a, d as DurationKey)) : true;
      const okCat = cats.length ? cats.some((c) => matchCategory(a, c as CatKey)) : true;
      if (!(okDur && okCat)) continue;
      for (const st of getArticleStates(a)) set.add(st);
    }
    return Array.from(set);
  }, [durations, cats]);

  // Compteurs par État (pour tooltips/caractéristiques)
  const countsByState = React.useMemo(() => {
    const counter: Record<string, number> = {};
    for (const a of filtered) {
      for (const st of getArticleStates(a)) {
        counter[st] = (counter[st] ?? 0) + 1;
      }
    }
    return counter;
  }, [filtered]);

  // Pour la section “Guides de voyage”
  const featured = filtered.slice(0, 12);
  const grid = filtered.slice(12, 48);

  // Map handler
  const onSelectState = (name: string) => {
    setActiveState(name);
    setTimeout(() => {
      document.getElementById("wetravel-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  // Travel Buddy filter states (very simple demo)
  const [buddyWhen, setBuddyWhen] = React.useState<string>("");
  const [buddyWhere, setBuddyWhere] = React.useState<string>("");

  const matchedBuddies = React.useMemo(() => {
    const okDate = (b: Buddy) =>
      !buddyWhen ||
      b.dates.from <= buddyWhen && buddyWhen <= b.dates.to;
    const okDest =
      !buddyWhere ||
      b.states.some((s) => norm(s) === norm(buddyWhere));
    return BUDDIES.filter((b) => okDate(b) && okDest);
  }, [buddyWhen, buddyWhere]);

  return (
    <main className="pb-20">
      {/* Header */}
      <header className="max-w-6xl mx-auto px-4 pt-8">
        <p className="text-xs uppercase tracking-wide text-rose-600 mb-1">WeTravel</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Inspire & planifie tes voyages</h1>
        <p className="text-slate-700 mt-3 text-[15px] leading-relaxed">
          Des idées pour 1 jour, un week-end, une semaine ou un mois — par thème (nature, villes, food, plages, roadtrips). 
          Filtre, repère les États sur la carte, puis ouvre nos guides.
        </p>
      </header>

      {/* Filtres globaux */}
      <section className="max-w-6xl mx-auto px-4 mt-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">Durée</p>
            <CategoryChips options={[...DURATIONS]} selected={durations} onChange={setDurations} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">Catégories</p>
            <CategoryChips options={[...CATEGORIES]} selected={cats} onChange={setCats} />
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 justify-end">
          <label className="text-xs uppercase tracking-wide text-slate-500">Trier par</label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-full bg-white"
          >
            <option value="date">Les plus récents</option>
            <option value="popular">Popularité</option>
          </select>
        </div>
      </section>

      {/* Carte + carrousel par État sélectionné */}
      <section className="relative max-w-7xl mx-auto mt-6 px-4 text-center">
        <MapUSA
          activeState={activeState}
          onSelect={onSelectState}
          countsByState={countsByState}
          // 👇 Si ton MapUSA supporte cette prop, il pourra foncer ces états.
          // Sinon, la carte restera comme avant (de façon rétro-compatible).
          highlightedStates={highlightedStates as any}
          exclude={[]}
          scrollTargetSelector="#wetravel-results"
          scrollOffsetPx={85}
        />
      </section>

      {/* Résultats / Guides de voyage */}
      <section id="wetravel-results" className="max-w-6xl mx-auto px-4 mt-8">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900">Guides de voyage</h2>
          {activeState !== "All" && (
            <button
              onClick={() => setActiveState("All")}
              className="text-xs text-slate-600 underline"
            >
              Réinitialiser l’État
            </button>
          )}
        </div>

        {featured.length > 0 ? (
          <ArticleCarousel
            items={toCarouselItems(featured)}
            showBadges={true}
            badgeMode="subOnly"
            badgePlacement="aboveTitle"
            showTitle={false}
            gap={20}
            autoPlayMs={0}
            className="mt-2"
          />
        ) : (
          <p className="text-sm text-slate-600">
            Aucun résultat avec ces filtres pour l’instant.
          </p>
        )}

        {grid.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 mt-6">
            {grid.map((a) => (
              <PhotoPost
                key={a.slug}
                title={a.title}
                image={a.cover || a.image}
                tag={a.subcategory || a.tag}
                href={`/article/${encodeURIComponent(a.slug)}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Outils pratiques */}
      <section className="max-w-6xl mx-auto px-4 mt-12">
        <h2 className="text-xl font-extrabold text-slate-900">Outils pratiques</h2>
        <div className="grid gap-4 md:grid-cols-3 mt-3">
          <Link href="/tools/budget" className="group rounded-2xl border border-rose-200 bg-white p-5 hover:shadow-sm">
            <div className="text-rose-700 font-semibold">Budget voyage</div>
            <p className="text-sm text-slate-600 mt-1">
              Estime tes coûts (transport, logement, activités) et tiens ton budget.
            </p>
            <div className="mt-3 text-xs text-rose-700 group-hover:underline">Ouvrir →</div>
          </Link>
          <Link href="/tools/transport" className="group rounded-2xl border border-rose-200 bg-white p-5 hover:shadow-sm">
            <div className="text-rose-700 font-semibold">Transports</div>
            <p className="text-sm text-slate-600 mt-1">
              Bus, trains, covoiturage : bons plans et comparateurs utiles.
            </p>
            <div className="mt-3 text-xs text-rose-700 group-hover:underline">Ouvrir →</div>
          </Link>
          <Link href="/tools/hostels" className="group rounded-2xl border border-rose-200 bg-white p-5 hover:shadow-sm">
            <div className="text-rose-700 font-semibold">Hébergements</div>
            <p className="text-sm text-slate-600 mt-1">
              Hébergements testés et approuvés (hostels, Airbnb, tips).
            </p>
            <div className="mt-3 text-xs text-rose-700 group-hover:underline">Ouvrir →</div>
          </Link>
        </div>
      </section>

      {/* Travel Buddy Finder */}
      <section className="max-w-6xl mx-auto px-4 mt-12">
        <h2 className="text-xl font-extrabold text-slate-900">Travel Buddy Finder</h2>

        <div className="mt-3 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-rose-200 bg-white p-4 md:col-span-1">
            <p className="text-xs uppercase tracking-wide text-slate-500 mb-2">Filtres</p>
            <label className="block text-sm text-slate-700 mb-1">Date souhaitée</label>
            <input
              type="date"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              value={buddyWhen}
              onChange={(e) => setBuddyWhen(e.target.value)}
            />
            <label className="block text-sm text-slate-700 mt-3 mb-1">État</label>
            <input
              type="text"
              placeholder="ex: California"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              value={buddyWhere}
              onChange={(e) => setBuddyWhere(e.target.value)}
            />
            <p className="text-[11px] text-slate-500 mt-2">
              Astuce : saisis le même État que tes filtres ci-dessus pour plus de matchs.
            </p>
          </div>

          <div className="md:col-span-2">
            {matchedBuddies.length === 0 ? (
              <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-4 text-slate-700">
                Aucun profil ne correspond à ces critères pour le moment.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {matchedBuddies.map((b) => (
                  <div key={b.id} className="rounded-2xl border border-rose-200 bg-white p-4 flex gap-3 items-center">
                    <img
                      src={b.avatar}
                      alt={b.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-slate-900">{b.name}</div>
                      <div className="text-xs text-slate-500">
                        {b.dates.from} → {b.dates.to} • {b.states.join(", ")}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {b.tags.map((t) => (
                          <span key={t} className="text-[11px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => alert(`👋 Tu as matché avec ${b.name} ! On te met en relation.`)}
                      className="px-3 py-2 rounded-full bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700"
                    >
                      Match 👋
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="max-w-6xl mx-auto px-4 mt-12">
        <div className="rounded-2xl bg-gradient-to-r from-rose-50 to-rose-100 border border-rose-200 p-5">
          <p className="text-slate-800">
            Tu as un bon plan voyage (trajet, hébergement, astuce) à partager ?
            {" "}
            <Link href="/contact" className="text-rose-700 font-semibold underline underline-offset-4">
              Envoie-le nous
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}

