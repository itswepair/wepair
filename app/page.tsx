'use client';
/**
 * ================================================
 * WePair — Page unique avec routing "in-file" via view
 * -----------------------------------------------
 * - Home (WePost / WeCare / WeTravel / Map / WeLive Calendar)
 * - Vues secondaires "welive" / "voyages" / "conseils" / "guides" / "article"
 * ================================================
 */

'use client';
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { articles as allArticles } from './data/articles';
import PhotoPost from './components/PhotoPost';
import EventCard from './components/EventCard';
import KPI from './components/KPI';
import ArticleCarousel from './components/ArticleCarousel';
import MapUSA from './components/MapUSA';
import WeLiveCalendar from './components/WeLiveCalendar';
import { events as weLiveEvents } from './data/events';
import CategoryChips from './components/CategoryChips';
import { toCarouselItems } from './utils/toCarouselItems';

/** Tri générique (date | popularité) */
type SortMode = "date" | "popular";
const sortByMode = (arr: any[], mode: SortMode) => {
  if (mode === "popular") return [...arr].sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
  return [...arr].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
};

/** Helpers de normalisation catégorie / sous-catégories **/
const pickCategory = (a: any) =>
  ((a?.category ?? a?.section ?? a?.we) ?? "")
    .toString()
    .trim()
    .toLowerCase();

const pickSubcats = (a: any): string[] => {
  const list = [
    a?.subcategory, // schéma actuel
    ...(Array.isArray(a?.subcats) ? a.subcats : []),
    ...(Array.isArray(a?.categories) ? a.categories : []),
    ...(Array.isArray(a?.tags) ? a.tags : []),
  ];
  return list
    .filter(Boolean)
    .map((s: any) => s.toString().trim().toLowerCase());
};

/** Vérifie si un article correspond à l’État sélectionné */
function matchesState(a: any, state: string) {
  if (!state || state === "All") return true;
  const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
  const ds = Array.isArray(a?.destinations) ? (a.destinations as string[]) : [];
  const stateField = typeof a?.state === "string" ? a.state : "";
  const target = norm(state);
  if (ds.some((d) => norm(d) === target)) return true;
  if (stateField && norm(stateField) === target) return true;
  return false;
}

/**
 * Hook de stats locales
 */
function useLocalStats(articles: Array<any>) {
  const [socials, setSocials] = useState({ instagram: 0, tiktok: 0, youtube: 0, spotify: 0 });
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/socials", { cache: "no-store" });
        if (res.ok) setSocials(await res.json());
      } catch {
        /* noop */
      }
    };
    load();
  }, []);

  const weguideCount = articles.filter(a => pickCategory(a) === "weguide").length;

  const destinationsSet = new Set<string>();
  for (const a of articles) {
    const d = (a as any).destinations as string[] | undefined;
    if (Array.isArray(d)) d.forEach(x => destinationsSet.add(x.trim()));
  }
  const destinationsCount =
    destinationsSet.size || articles.filter(a => pickCategory(a) === "wetravel").length;

  const members = socials.instagram + socials.tiktok + socials.youtube;
  return { members, weguideCount, destinationsCount };
}

export default function WePairBlog() {
  /** ----------- ROUTING INTERNE ----------- */
  const [view, setView] = useState<
    "home" | "welive" | "wetravel" | "wecare" | "weguide" | "welearn" | "wecook" | "weshare" | "article"
  >("home");

  /** UI : header collant, etc. */
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled((window?.scrollY ?? 0) > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /** ----------- WeCare ----------- */
  const wecareAll = (allArticles ?? []).filter(a => pickCategory(a) === "wecare");

  const wecareSubcats = Array.from(
    new Set(wecareAll.flatMap(a => pickSubcats(a)))
  ) as string[];

  const [careCats, setCareCats] = useState<string[]>(wecareSubcats);
  const [careSort, setCareSort] = useState<SortMode>("date");

  const wecareFilteredSorted = useMemo(() => {
    const filtered =
      careCats.length === 0
        ? wecareAll
        : wecareAll.filter(a => {
            const subs = pickSubcats(a);
            return careCats.some(sel => subs.includes(sel.toLowerCase()));
          });
    return sortByMode(filtered, careSort);
  }, [wecareAll, careCats, careSort]);

  const weCareRaw = useMemo(() => {
    const base = wecareAll;
    const filtered =
      careCats.length > 0
        ? base.filter(a => {
            const subs = pickSubcats(a);
            return careCats.some(sel => subs.includes(sel.toLowerCase()));
          })
        : base;
    return sortByMode(filtered, careSort);
  }, [wecareAll, careCats, careSort]);

  /** ----------- WeTravel (vue globale) ----------- */
  const wetravelAll = allArticles.filter(a => pickCategory(a) === "wetravel");
  const wetravelSubcats = Array.from(new Set(wetravelAll.map(a => a.subcategory).filter(Boolean))) as string[];

  const [travelCats, setTravelCats] = useState<string[]>(wetravelSubcats);
  const [travelSort, setTravelSort] = useState<SortMode>("date");

  const wetravelFilteredSorted = sortByMode(
    wetravelAll.filter(a =>
      travelCats.length === 0 ? true : (a.subcategory ? travelCats.includes(a.subcategory) : true)
    ),
    travelSort
  );

  /** ----------- Stats dynamiques ----------- */
  const { members, weguideCount, destinationsCount } = useLocalStats(allArticles ?? []);

  /** ----------- Données MapUSA ----------- */
  const [activeState, setActiveState] = useState("All");
  const stateGuides = {
    Maryland: [
      {
        title: "Annapolis – balade au port & adresses",
        tag: "WeGuide",
        image:
          "https://images.unsplash.com/photo-1526481280698-8fcc17a1a590?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Baltimore – cafés, musées, quartiers",
        tag: "City",
        image:
          "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80",
      },
    ],
    California: [
      {
        title: "Los Angeles – essentiels & budget",
        tag: "WeGuide",
        image:
          "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Yosemite – week-end nature",
        tag: "Nature",
        image:
          "https://images.unsplash.com/photo-1493246318656-5b8c29f0a39b?auto=format&fit=crop&w=800&q=80",
      },
    ],
    "New York": [
      {
        title: "NYC – musées gratuits & quartiers",
        tag: "WeGuide",
        image:
          "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Upstate – Hudson Valley",
        tag: "Nature",
        image:
          "https://images.unsplash.com/photo-1477414348463-c0eb7f1359b6?auto=format&fit=crop&w=800&q=80",
      },
    ],
  } as const;

  const countsByState = React.useMemo(
    () =>
      Object.fromEntries(
        Object.entries(stateGuides).map(([state, arr]) => [state, Array.isArray(arr) ? arr.length : 0])
      ),
    [stateGuides]
  );

  /** ----------- Sélection par État : carrousels sous la carte ----------- */
  const weguideInState = allArticles.filter(
    (a) => pickCategory(a) === "weguide" && matchesState(a, activeState)
  );

  const wetravelInStateAll = allArticles.filter(
    (a) => pickCategory(a) === "wetravel" && matchesState(a, activeState)
  );

  const wetravelSubcatsForState = Array.from(
    new Set(wetravelInStateAll.map((a) => a.subcategory).filter(Boolean) as string[])
  );

  const [travelCatsMap, setTravelCatsMap] = React.useState<string[]>(wetravelSubcatsForState);
  React.useEffect(() => {
    setTravelCatsMap(wetravelSubcatsForState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeState, wetravelSubcatsForState.length]);

  const wetravelInState = wetravelInStateAll.filter((a) =>
    travelCatsMap.length === 0 ? true : a.subcategory ? travelCatsMap.includes(a.subcategory) : true
  );

  /** ----------- WePost (featured) ----------- */
  const featuredArticles = [
    {
      slug: "Préparer son départ",
      title: "Préparer son départ : visa, valise & mental",
      tag: "Avant de partir",
      image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    },
    {
      slug: "Être Au Pair à DC",
      title: "Une journée dans la peau d'une au pair à DC",
      tag: "Vie quotidienne",
      image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
    },
    {
      slug: "Week-end à Annapolis",
      title: "Week-end à Annapolis : entre mer et charme US",
      tag: "WeTravel",
      image: "https://images.unsplash.com/photo-1526481280698-8fcc17a1a590?auto=format&fit=crop&w=800&q=80",
    },
    {
      slug: "Trouver ses repères",
      title: "Trouver ses repères à l'étranger",
      tag: "WeCare",
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
    },
    {
      slug: "Cafés dans le Maryland",
      title: "Petits cafés à ne pas manquer dans le Maryland",
      tag: "Lifestyle",
      image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
    },
    {
      slug: "Rencontrer des Au Pairs",
      title: "Comment rencontrer d'autres au pairs ?",
      tag: "Communauté",
      image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80",
    },
  ];

  /** ----------- WeTravel (teaser local) ----------- */
  const wetravelItems = [
    {
      slug: "boston-48h",
      title: "Boston en 48h : culture & coffee",
      tag: "WeTravel",
      image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    },
    {
      slug: "east-coast-roadtrip",
      title: "Road trip East Coast",
      tag: "Road trip",
      image: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=800&q=80",
    },
    {
      slug: "chicago-winter",
      title: "Chicago sous la neige",
      tag: "Hiver",
      image: "https://images.unsplash.com/photo-1486308510493-aa64833634ef?auto=format&fit=crop&w=800&q=80",
    },
    {
      slug: "yosemite-weekend",
      title: "Yosemite – week-end nature",
      tag: "Nature",
      image: "https://images.unsplash.com/photo-1493246318656-5b8c29f0a39b?auto=format&fit=crop&w=800&q=80",
    },
    {
      slug: "annapolis-weekend",
      title: "Week-end à Annapolis",
      tag: "WeTravel",
      image: "https://images.unsplash.com/photo-1526481280698-8fcc17a1a590?auto=format&fit=crop&w=800&q=80",
    },
  ];

  return (
    <div className="min-h-dvh bg-bg-rose-50/40 font-sans">
      {/* ======================= HOME ======================= */}
      {view === "home" && (
        <>
          {/* ---- Intro courte ---- */}
          <section className="max-w-4xl mx-auto px-4 text-center mt-8">
            <p className="text-ink/80 mx-auto max-w-2xl text-sm leading-relaxed">
              WePair est un magazine communautaire créé par Carolane et Justine. On partage des guides, des bons plans
              et la vraie vie au pair à l'étranger.
            </p>
          </section>

          {/* ---- KPIs dynamiques ---- */}
          <section className="max-w-4xl mx-auto mt-8 px-4 text-center">
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-rose-dark">{(members / 1000).toFixed(1)}k+</div>
                <p className="text-[11px] text-rose-dark/60 uppercase tracking-wide">membres</p>
              </div>
              <KPI label="Guides" value={weguideCount} className="text-rose-dark" />
              <KPI label="Destinations" value={destinationsCount} className="text-rose-dark" />
            </div>
            <p className="mt-2 text-[11px] text-ink-500">
              *Membres ≈ Instagram + TikTok + YouTube (MAJ par /api/socials).
            </p>
          </section>

          {/* ---- WePost (carrousel des nouveautés) + tri ---- */}
          <section className="max-w-7xl mx-auto mt-12 px-4">
            <h3 className="text-xl font-bold text-rose-dark mb-3 text-center">WePost — Nouveautés</h3>
            <div className="flex flex-wrap items-center justify-end gap-3 mb-3"></div>
            <ArticleCarousel
              items={toCarouselItems(sortByMode(featuredArticles as any[], careSort))}
              gap={24}
              autoPlayMs={6000}
              showTitle={false}
              showBadges={true}
              badgeMode="subOnly"
              badgePlacement="aboveTitle"
            />
          </section>

          {/* ---- WeCare (bulles multi-sélection + carrousel) ---- */}
          <section className="max-w-7xl mx-auto mt-12 px-4">
            <h3 className="text-xl font-bold text-rose-dark mb-2 text-center">WeCare — Conseils & Vie d'au pair</h3>
            {/* Bulles sous-catégories + tri */}
            <div className="flex flex-col gap-2 mb-3">
              <CategoryChips options={wecareSubcats} selected={careCats} onChange={setCareCats} />
              <div className="flex items-center gap-2 self-end">
                <label className="text-xs uppercase tracking-wide text-ink-500">Trier par</label>
                <select
                  value={careSort}
                  onChange={(e) => setCareSort(e.target.value as SortMode)}
                  className="px-3 py-2 text-sm border border-beige rounded-full bg-beige"
                >
                  <option value="date">Les plus récents</option>
                  <option value="popular">Popularité</option>
                </select>
              </div>
            </div>
            <ArticleCarousel
              items={toCarouselItems(weCareRaw)}
              showTitle={false}
              showBadges={true}
              badgeMode="subOnly"
              autoPlayMs={0}
              className="mt-2"
            />
          </section>

          {/* ---- WeGuide (teaser) ---- */}
          <section className="max-w-7xl mx-auto mt-16 mb-6 px-4">
            <h3 className="text-xl font-bold text-rose-dark mb-4 text-center">
              WeGuide &amp; WeTravel - Guides par États
            </h3>
            <div className="grid gap-6 md:grid-cols-3">{/* teaser guides */}</div>
          </section>

          {/* ---- Carte USA interactive ---- */}
          <section className="relative max-w-7xl mx-auto mt-4 px-4 text-center">
            <MapUSA
              activeState={activeState}
              onSelect={(name) => setActiveState(name)}
              countsByState={countsByState}
              exclude={[]}
              scrollTargetSelector="#results-end"
              // ⬅️ on vise l'ancre APRÈS WeTravel
              scrollOffsetPx={85} // ⬅️ augmente ici pour remonter plus haut
            />

            <div className="mt-6">
              {activeState === "All" ? (
                <p className="text-ink/60 text-sm">
                  Clique sur un État pour afficher nos articles <strong>WeGuide</strong> et{" "}
                  <strong>WeTravel</strong>.
                </p>
              ) : (
                <div className="text-left max-w-7xl mx-auto">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-lg font-semibold text-rose-dark">
                      {activeState} — Sélection d’articles
                    </h4>
                    <button onClick={() => setActiveState("All")} className="text-xs text-ink/60 underline">
                      Réinitialiser
                    </button>
                  </div>

                  {/* WeGuide (min-height pour stabiliser pendant chargement images) */}
                  <section className="mb-10 min-h-[340px]">
                    {weguideInState.length > 0 ? (
                      <ArticleCarousel
                        items={toCarouselItems(weguideInState)}
                        title={`WeGuide — ${activeState}`}
                        showTitle={true}
                        gap={20}
                        autoPlayMs={0}
                      />
                    ) : (
                      <p className="text-sm text-ink-500 mt-2 text-center">
                        Pas encore de guides pour <strong>{activeState}</strong>.
                      </p>
                    )}
                  </section>

                  {/* WeTravel (chips + carousel) + min-height */}
                  <section className="min-h-[340px]">
                    {wetravelSubcatsForState.length > 0 && (
                      <div className="flex flex-col gap-2 mb-3">
                        <CategoryChips
                          options={wetravelSubcatsForState}
                          selected={travelCatsMap}
                          onChange={setTravelCatsMap}
                        />
                      </div>
                    )}
                    {wetravelInState.length > 0 ? (
                      <ArticleCarousel
                        items={toCarouselItems(wetravelInState)}
                        title={`WeTravel — ${activeState}`}
                        showTitle={true}
                        gap={20}
                        autoPlayMs={0}
                      />
                    ) : (
                      <p className="text-sm text-ink-500 mt-2 text-center">
                        Pas encore d’articles voyage pour <strong>{activeState}</strong>.
                      </p>
                    )}
                  </section>

                  {/* ⬇️ Ancre de FIN : le scroll vise ce point pour aligner le bas */}
                  <div id="results-end" className="h-px" />
                </div>
              )}
            </div>
          </section>

          {/* ---- WeLive — CALENDRIER SUR LA HOME ---- */}
          <section className="max-w-7xl mx-auto mt-16 px-4 mb-24">
            <h3 className="text-xl font-bold text-rose-dark mb-2 text-center">WeLive — Agenda (prochains mois)</h3>
            <p className="text-center text-sm text-ink-500 mb-4">Fêtes, évènements nationaux, concerts, festivals…</p>

            <WeLiveCalendar
              events={weLiveEvents}
              startOn="monday"
              maxCardsPerDay={2}
              categoryColors={{
                Concert: { bg: "bg-indigo-100", text: "text-indigo-700", ring: "ring-indigo-300", border: "border-indigo-300" },
                Festival: { bg: "bg-amber-100", text: "text-amber-700", ring: "ring-amber-300", border: "border-amber-300" },
                National: { bg: "bg-rose-light", text: "text-rose-dark", ring: "ring-rose-mid/40", border: "border-rose-300" },
                Sport: { bg: "bg-emerald-100", text: "text-emerald-700", ring: "ring-emerald-300", border: "border-emerald-300" },
                Culture: { bg: "bg-sky-100", text: "text-sky-700", ring: "ring-sky-300", border: "border-sky-300" },
                Nourriture: { bg: "bg-green-100", text: "text-green-700", ring: "ring-green-300", border: "border-green-300" },
                default: { bg: "bg-ink-100", text: "text-ink/80", ring: "ring-ink-300", border: "border-beige" },
              }}
            />
          </section>
        </>
      )}

      {/* ======================= VUES SECONDAIRES ======================= */}

      {/* WeLive */}
      {view === "welive" && (
        <section className="max-w-7xl mx-auto mt-10 px-4">
          <h2 className="text-2xl font-bold text-ink text-center mb-2">WeLive — Agenda (3–4 prochains mois)</h2>
          <p className="text-center text-sm text-ink-500 mb-4">
            Fêtes, évènements nationaux, concerts, festivals et plus encore.
          </p>
          <WeLiveCalendar events={weLiveEvents} monthsAhead={4} />
        </section>
      )}

      {/* WeTravel */}
      {view === "wetravel" && (
        <section className="max-w-7xl mx-auto mt-10 px-4">
          <h2 className="text-2xl font-bold text-ink text-center mb-2">WeTravel — Voyages & Week-ends</h2>
          <div className="flex flex-col gap-2 mb-4">
            <CategoryChips options={wetravelSubcats} selected={travelCats} onChange={setTravelCats} />
            <div className="flex items-center gap-2 self-end">
              <label className="text-xs uppercase tracking-wide text-ink-500">Trier par</label>
              <select
                value={travelSort}
                onChange={(e) => setTravelSort(e.target.value as SortMode)}
                className="px-3 py-2 text-sm border border-beige rounded-full bg-beige"
              >
                <option value="date">Les plus récents</option>
                <option value="popular">Popularité</option>
              </select>
            </div>
          </div>
          <ArticleCarousel items={toCarouselItems(wetravelFilteredSorted)} showTitle={false} gap={20} autoPlayMs={0} className="mt-2" />
        </section>
      )}

      {/* WeCare */}
      {view === "wecare" && (
        <section className="max-w-7xl mx-auto mt-10 px-4">
          <h2 className="text-2xl font-bold text-ink text-center mb-2">WeCare — Conseils & Vie d'au pair</h2>
          <div className="flex flex-col gap-2 mb-4">
            <CategoryChips options={wecareSubcats} selected={careCats} onChange={setCareCats} />
            <div className="flex items-center gap-2 self-end">
              <label className="text-xs uppercase tracking-wide text-ink-500">Trier par</label>
              <select
                value={careSort}
                onChange={(e) => setCareSort(e.target.value as SortMode)}
                className="px-3 py-2 text-sm border border-beige rounded-full bg-beige"
              >
                <option value="date">Les plus récents</option>
                <option value="popular">Popularité</option>
              </select>
            </div>
          </div>
          <ArticleCarousel items={toCarouselItems(wecareFilteredSorted)} showTitle={false} gap={20} autoPlayMs={0} className="mt-2" />
        </section>
      )}

      {/* WeGuide */}
      {view === "weguide" && (
        <section className="max-w-7xl mx-auto mt-10 px-4">
          <h2 className="text-2xl font-bold text-ink text-center mb-6">Guides par États & Villes</h2>
          <div className="grid gap-6 md:grid-cols-3"></div>
        </section>
      )}

      {/* Article : démo */}
      {view === "article" && (
        <article className="max-w-3xl mx-auto mt-10 px-4">
          <div className="rounded-3xl overflow-hidden shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
              alt="cover"
              className="w-full h-80 object-cover"
            />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-ink">Préparer son départ : visa, valise & mental</h1>
          <p className="mt-1 text-xs uppercase tracking-wide text-ink-500">Avant de partir • 8 min</p>
          <div className="prose prose-rose mt-6 max-w-none">
            <p>
              Texte d’exemple pour la mise en page d’un article type. Introduction courte qui situe le contexte, la
              promesse du guide, et le ton de WePair.
            </p>
            <h3>Checklist express</h3>
            <ul>
              <li>Visa et documents</li>
              <li>Assurance & banque</li>
              <li>Budget & valise</li>
            </ul>
            <h3>Conseils pratiques</h3>
            <p>
              Quelques paragraphes de conseils concrets. Utiliser des intertitres courts, des listes et des visuels pour
              aérer.
            </p>
          </div>
        </article>
      )}
    </div>
  );
}
