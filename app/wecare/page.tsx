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

const isWeCare = (a: any) => {
  const cat = norm(a?.category ?? a?.section ?? a?.we);
  return cat === "wecare" || cat === "conseils";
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
   Mapping des 4 sous-parties
   (clés internes stables → libellés affichés)
   ========================= */
const SUBPARTS = {
  se_preparer: "Se préparer",
  le_vivre: "Le vivre",
  souvenirs: "Garder des souvenirs",
  careplus: "CarePlus",
} as const;

type SubPartKey = keyof typeof SUBPARTS;

/* =========================
   Détection automatique de la sous-partie
   à partir des tags/titres/desc
   ========================= */
const getSubPartKey = (a: any): SubPartKey | null => {
  const pool = [a?.subcategory, ...(getTags(a) || [])].map(norm);
  const text = [a?.title, a?.excerpt, a?.description].map(norm).join(" ");

  const hit = (needle: string) =>
    pool.some((t) => t.includes(needle)) || text.includes(needle);

  // Se préparer
  if (
    hit("se preparer") ||
    hit("se-preparer") ||
    hit("se_preparer") ||
    hit("preparer") ||
    hit("préparer") ||
    hit("avant")
  ) {
    return "se_preparer";
  }

  // Le vivre (pendant)
  if (hit("le vivre") || hit("vivre") || hit("pendant") || hit("experience") || hit("expérience")) {
    return "le_vivre";
  }

  // Garder des souvenirs (retour)
  if (
    hit("souvenir") ||
    hit("souvenirs") ||
    hit("garder des souvenirs") ||
    hit("retour") ||
    hit("bilan")
  ) {
    return "souvenirs";
  }

  // CarePlus
  if (hit("careplus") || hit("care plus") || hit("bonus")) return "careplus";

  return null;
};

/* =========================
   Sous-sous catégories proposées (presets)
   ========================= */
const SUBSUB_PRESETS: Record<SubPartKey, string[]> = {
  se_preparer: [
    "Visa & Paperasse",
    "Budget",
    "Banque & Téléphone",
    "Assurance & Santé",
    "Permis & Conduite",
    "Valise & Logement",
    "Mindset & Attentes",
  ],
  le_vivre: [
    "Vie quotidienne",
    "Famille d'accueil",
    "École & Cours",
    "Transport & Conduite",
    "Santé & Bien-être",
    "Légal & Administration",
    "Réseau & Communauté",
  ],
  souvenirs: [
    "Retour & Réadaptation",
    "CV & Carrière",
    "Études",
    "Souvenirs & Bilan",
    "Administratif retour",
  ],
  careplus: [
    "Santé mentale",
    "Budget Plus",
    "Productivité",
    "Bonnes adresses",
    "Promos & Deals",
  ],
};

/* =========================
   Données de base
   ========================= */
const ALL_WECARE = articles.filter(isWeCare);

// Regroupe les articles par sous-partie (nouvelles clés)
const BY_PART: Record<SubPartKey, any[]> = {
  se_preparer: ALL_WECARE.filter((a) => getSubPartKey(a) === "se_preparer"),
  le_vivre: ALL_WECARE.filter((a) => getSubPartKey(a) === "le_vivre"),
  souvenirs: ALL_WECARE.filter((a) => getSubPartKey(a) === "souvenirs"),
  careplus: ALL_WECARE.filter((a) => getSubPartKey(a) === "careplus"),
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
type SortMode = "date" | "popular" | "favorite";
const sortByMode = (arr: any[], mode: SortMode) => {
  if (mode === "popular") return [...arr].sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
  return [...arr].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
};

/* =========================
   UI: section bloc
   ========================= */
function SectionBlock({
  partKey,
  title,
  items,
  presetSubSub,
}: {
  partKey: SubPartKey;
  title: string;
  items: any[];
  presetSubSub: string[];
}) {
  const [sort, setSort] = React.useState<SortMode>("date");

  // liste de chips disponibles pour cette section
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
  const grid = sorted.slice(10, 34);

  return (
    <section className="max-w-6xl mx-auto px-4 mt-10">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          {title}
        </h2>
        <div className="flex items-center gap-2">
          <label className="text-xs uppercase tracking-wide text-slate-500">Trier par</label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-full bg-white"
          >
            <option value="date">Récents</option>
            <option value="popular">Popularité</option>
            <option value="favorite">Favorites</option>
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
          badgePlacement="aboveTitle"
          showTitle={false}
          gap={20}
          autoPlayMs={0}
          className="mt-2"
        />
      ) : (
        <div className="rounded-2xl border border-rose-100 bg-white p-6 text-center text-slate-600">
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
export default function WeCarePage() {
  const router = useRouter();
  const params = useSearchParams();

  // Deep-link: ?part=se_preparer|le_vivre|souvenirs|careplus → scroll vers la section
  const partParam = (params.get("part") || "") as SubPartKey;
  React.useEffect(() => {
    const allowed: SubPartKey[] = ["se_preparer", "le_vivre", "souvenirs", "careplus"];
    if (allowed.includes(partParam)) {
      const el = document.getElementById(`wecare-${partParam}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [partParam]);

  return (
    <main className="pb-20">
      {/* Header simple & cohérent avec la home */}
      <header className="max-w-6xl mx-auto px-4 pt-8">
        <p className="text-xs uppercase tracking-wide text-rose-600 mb-1">WeCare</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Conseils & vie d’au pair</h1>
        <p className="text-slate-700 mt-2 max-w-6xl">
          Quatre grandes étapes — <strong>Se préparer</strong>, <strong>Le vivre</strong>, <strong>Garder des souvenirs</strong> et <strong>CarePlus</strong>.{" "}
          Dans chaque partie, utilise les onglets pour cibler ce qui t’intéresse (budget, paperasse, santé, etc.).
        </p>
      </header>

      {/* NAV rapide vers les 4 parties */}
      <nav className="max-w-6xl mx-auto px-4 mt-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["se_preparer", "Se préparer"],
              ["le_vivre", "Le vivre"],
              ["souvenirs", "Garder des souvenirs"],
              ["careplus", "CarePlus"],
            ] as [SubPartKey, string][]
          ).map(([k, label]) => (
            <a
              key={k}
              href={`#wecare-${k}`}
              className="text-xs px-3 py-2 rounded-full bg-rose-100 text-rose-700 border border-rose-200 hover:bg-rose-50"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`wecare-${k}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                // maj de l'URL (facultatif)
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

      {/* 4 grandes sous-parties, chacune avec ses onglets internes */}
      <div id="wecare-se_preparer">
        <SectionBlock
          partKey="se_preparer"
          title={SUBPARTS.se_preparer}
          items={BY_PART.se_preparer}
          presetSubSub={SUBSUB_PRESETS.se_preparer}
        />
      </div>

      <div id="wecare-le_vivre">
        <SectionBlock
          partKey="le_vivre"
          title={SUBPARTS.le_vivre}
          items={BY_PART.le_vivre}
          presetSubSub={SUBSUB_PRESETS.le_vivre}
        />
      </div>

      <div id="wecare-souvenirs">
        <SectionBlock
          partKey="souvenirs"
          title={SUBPARTS.souvenirs}
          items={BY_PART.souvenirs}
          presetSubSub={SUBSUB_PRESETS.souvenirs}
        />
      </div>

      <div id="wecare-careplus">
        <SectionBlock
          partKey="careplus"
          title={SUBPARTS.careplus}
          items={BY_PART.careplus}
          presetSubSub={SUBSUB_PRESETS.careplus}
        />
      </div>

      {/* CTA final */}
      <section className="max-w-6xl mx-auto px-4 mt-12">
        <div className="rounded-2xl bg-gradient-to-r from-rose-50 to-rose-100 border border-rose-200 p-5">
          <p className="text-slate-800">
            Une idée de sujet pour WeCare ?{" "}
            <Link href="/contact" className="text-rose-700 font-semibold underline underline-offset-4">
              Écris-nous
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}