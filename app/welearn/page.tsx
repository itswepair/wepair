"use client";

import React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { articles } from "../data/articles";
import ArticleCarousel from "../components/ArticleCarousel";
import PhotoPost from "../components/PhotoPost";
import CategoryChips from "../components/CategoryChips";
import { toCarouselItems } from "../utils/toCarouselItems";

/* =========================
   Helpers de normalisation
   ========================= */
const norm = (s?: string) =>
  (s ?? "")
    .toString()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase();

const isWeLearn = (a: any) => {
  const cat = norm(a?.category ?? a?.section ?? a?.we);
  return cat === "welearn" || cat === "learn" || cat === "education" || cat === "ressources" || cat === "resources";
};

// récupère une liste "tags" (sous-sous catégories possibles)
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

/* =========================
   6 grandes sous-parties (sections)
   ========================= */
const SUBPARTS = {
  english: "Cours d’anglais & expressions",
  edutainment: "Divertissements qui font progresser",
  budget: "Gestion de budget",
  firstaid: "Cours “Premiers secours”",
  wellbeing: "Gestion du stress & bien-être",
  hostparents: "Comprendre la culture des parents d’accueil",
} as const;

type SubPartKey = keyof typeof SUBPARTS;

// Essaie d’affecter l’article à une des sous-parties
const getSubPartKey = (a: any): SubPartKey | null => {
  const pool = [a?.subcategory, ...(getTags(a) || [])].map(norm);
  const text = [a?.title, a?.excerpt, a?.description].map(norm).join(" ");

  const hit = (needle: string) =>
    pool.some((t) => t.includes(needle)) || text.includes(needle);

  if (hit("anglais") || hit("expression") || hit("vocab") || hit("grammar") || hit("toeic") || hit("ielts"))
    return "english";
  if (hit("lecture") || hit("livre") || hit("cinema") || hit("film") || hit("movie") || hit("musique") || hit("music") || hit("podcast") || hit("serie") || hit("série"))
    return "edutainment";
  if (hit("budget") || hit("finance") || hit("banque") || hit("money"))
    return "budget";
  if (hit("secours") || hit("first aid") || hit("cpr"))
    return "firstaid";
  if (hit("stress") || hit("bien etre") || hit("bien-être") || hit("mental") || hit("mindfulness") || hit("health"))
    return "wellbeing";
  if (hit("parents d accueil") || hit("parents d’accueil") || hit("host") || hit("culture") || hit("famille d accueil"))
    return "hostparents";
  return null;
};

/* =========================
   Sous-sous catégories proposées (chips)
   Sers de guide d’ordre + on auto-ajoute les tags réels manquants
   ========================= */
const SUBSUB_PRESETS: Record<SubPartKey, string[]> = {
  english: [
    "Vocabulaire du quotidien",
    "Expressions utiles",
    "Prononciation",
    "Grammaire",
    "Exercices rapides",
    "Examens (TOEIC/IELTS)",
  ],
  edutainment: [
    "Livres & Lecture",
    "Films & Séries",
    "Podcasts",
    "Musique & Lyrics",
    "YouTube & Chaînes",
  ],
  budget: [
    "Budget mensuel",
    "Banque & Cartes",
    "Astuce épargne",
    "Vie quotidienne",
    "Applications utiles",
  ],
  firstaid: [
    "Gestes qui sauvent",
    "CPR & AED",
    "Traumatismes",
    "Trousse de secours",
    "Formations & Certifs",
  ],
  wellbeing: [
    "Stress & Anxiété",
    "Sommeil",
    "Productivité douce",
    "Méditation",
    "Sport & Habitudes",
  ],
  hostparents: [
    "Communication",
    "Différences culturelles",
    "Conflits & Solutions",
    "Attentes & Règles",
    "Exemples concrets",
  ],
};

/* =========================
   Données de base
   ========================= */
const ALL_WELEARN = articles.filter(isWeLearn);

// Regroupe les articles par sous-partie
const BY_PART: Record<SubPartKey, any[]> = {
  english: ALL_WELEARN.filter((a) => getSubPartKey(a) === "english"),
  edutainment: ALL_WELEARN.filter((a) => getSubPartKey(a) === "edutainment"),
  budget: ALL_WELEARN.filter((a) => getSubPartKey(a) === "budget"),
  firstaid: ALL_WELEARN.filter((a) => getSubPartKey(a) === "firstaid"),
  wellbeing: ALL_WELEARN.filter((a) => getSubPartKey(a) === "wellbeing"),
  hostparents: ALL_WELEARN.filter((a) => getSubPartKey(a) === "hostparents"),
};

// Construit les sous-sous catégories (chips) par sous-partie
const computeSubSubCats = (list: any[], preset: string[]) => {
  const existing = new Set<string>();
  list.forEach((a) => getTags(a).forEach((t) => existing.add(t)));
  // On garde l’ordre du preset puis on ajoute les tags non listés
  const extra = [...existing].filter(
    (t) => !preset.some((p) => norm(p) === norm(t))
  );
  return [...preset, ...extra];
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
   UI: section bloc réutilisable
   ========================= */
function SectionBlock({
  title,
  items,
  presetSubSub,
}: {
  title: string;
  items: any[];
  presetSubSub: string[];
}) {
  const [sort, setSort] = React.useState<SortMode>("date");

  // Chips disponibles pour cette section
  const chips = React.useMemo(() => computeSubSubCats(items, presetSubSub), [items, presetSubSub]);

  // sélection par défaut = tout coché
  const [active, setActive] = React.useState<string[]>(chips);

  // filtrage
  const filtered = React.useMemo(() => {
    if (!active.length) return items;
    return items.filter((a) => {
      const tags = getTags(a).map((t) => norm(t));
      return active.some((label) => tags.includes(norm(label)));
    });
  }, [items, active]);

  const sorted = React.useMemo(() => sortByMode(filtered, sort), [filtered, sort]);

  const featured = sorted.slice(0, 10);
  const grid = sorted.slice(10, 36);

  return (
    <section className="max-w-6xl mx-auto px-4 mt-10">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-extrabold text-ink">{title}</h2>
        <div className="flex items-center gap-2">
          <label className="text-xs uppercase tracking-wide text-ink-500">Trier par</label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="px-3 py-2 text-sm border border-beige rounded-full bg-beige"
          >
            <option value="date">Récents</option>
            <option value="popular">Popularité</option>
          </select>
        </div>
      </div>

      {/* Chips (onglets de sous-sous catégories) */}
      {chips.length > 0 && (
        <div className="mb-3">
          <CategoryChips options={chips} selected={active} onChange={setActive} />
        </div>
      )}

      {/* Carrousel en tête de section */}
      {featured.length > 0 ? (
        <ArticleCarousel
          items={toCarouselItems(featured)}
          showBadges={true}
          badgeMode="subOnly"
          badgePlacement="aboveTitle"  // badges sub en bas + titre
          showTitle={false}
          gap={20}
          autoPlayMs={0}
          className="mt-2"
        />
      ) : (
        <div className="rounded-2xl border border-rose-100 bg-beige p-6 text-center text-ink/60">
          Aucun article pour <strong>{title}</strong> pour le moment.
        </div>
      )}

      {/* Grille d’articles */}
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
  );
}

/* =========================
   Page principale
   ========================= */
export default function WeLearnPage() {
  const router = useRouter();
  const params = useSearchParams();

  // Deep-link: ?part=english|edutainment|budget|firstaid|wellbeing|hostparents
  const partParam = (params.get("part") || "").toLowerCase();
  React.useEffect(() => {
    const allowed = Object.keys(SUBPARTS);
    if (allowed.includes(partParam)) {
      const el = document.getElementById(`welearn-${partParam}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [partParam]);

  return (
    <main className="pb-20">
      {/* Header */}
      <header className="max-w-6xl mx-auto px-4 pt-8">
        <p className="text-xs uppercase tracking-wide text-rose-600 mb-1">WeLearn</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">Ressources éducatives</h1>
        <p className="text-ink/80 mt-3 text-[15px] leading-relaxed">
          Progresser en anglais, apprendre en s’amusant, gérer son budget, se former aux premiers secours,
          prendre soin de soi et mieux comprendre ses parents d’accueil. Explore nos ressources
          sélectionnées pour t’aider au quotidien.
        </p>
      </header>

      {/* NAV rapide vers les 6 parties */}
      <nav className="max-w-6xl mx-auto px-4 mt-4">
        <div className="flex flex-wrap gap-2">
          {(Object.entries(SUBPARTS) as [SubPartKey, string][]).map(([k, label]) => (
            <a
              key={k}
              href={`#welearn-${k}`}
              className="text-xs px-3 py-2 rounded-full bg-rose-light text-rose-dark border border-rose-200 hover:bg-rose-50"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`welearn-${k}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                const url = new URL(window.location.href);
                url.searchParams.set("part", k);
                router.replace(url.toString());
              }}
            >
              {label}
            </a>
          ))}
        </div>
      </nav>

      {/* 6 grandes sections, chacune avec ses onglets internes */}
      <div id="welearn-english">
        <SectionBlock
          title={SUBPARTS.english}
          items={BY_PART.english}
          presetSubSub={SUBSUB_PRESETS.english}
        />
      </div>

      <div id="welearn-edutainment">
        <SectionBlock
          title={SUBPARTS.edutainment}
          items={BY_PART.edutainment}
          presetSubSub={SUBSUB_PRESETS.edutainment}
        />
      </div>

      <div id="welearn-budget">
        <SectionBlock
          title={SUBPARTS.budget}
          items={BY_PART.budget}
          presetSubSub={SUBSUB_PRESETS.budget}
        />
      </div>

      <div id="welearn-firstaid">
        <SectionBlock
          title={SUBPARTS.firstaid}
          items={BY_PART.firstaid}
          presetSubSub={SUBSUB_PRESETS.firstaid}
        />
      </div>

      <div id="welearn-wellbeing">
        <SectionBlock
          title={SUBPARTS.wellbeing}
          items={BY_PART.wellbeing}
          presetSubSub={SUBSUB_PRESETS.wellbeing}
        />
      </div>

      <div id="welearn-hostparents">
        <SectionBlock
          title={SUBPARTS.hostparents}
          items={BY_PART.hostparents}
          presetSubSub={SUBSUB_PRESETS.hostparents}
        />
      </div>

      {/* CTA final */}
      <section className="max-w-6xl mx-auto px-4 mt-12">
        <div className="rounded-2xl bg-gradient-to-r from-rose-50 to-rose-100 border border-rose-200 p-5">
          <p className="text-ink/90">
            Une ressource coup de cœur à proposer pour WeLearn ?
            {" "}
            <Link href="/contact" className="text-rose-dark font-semibold underline underline-offset-4">
              Partage-la avec nous
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
