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
   Helpers de normalisation
   ========================= */
const norm = (s?: string) =>
  (s ?? "")
    .toString()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase();

const getArticleStates = (a: any): string[] => {
  const states: string[] = [];
  if (typeof a?.state === "string") states.push(a.state);
  if (Array.isArray(a?.destinations)) states.push(...a.destinations);
  return states.map((x) => x.toString().trim()).filter(Boolean);
};

const isWeGuide = (a: any) => {
  const cat = norm(a?.category ?? a?.section ?? a?.we);
  return cat === "weguide" || cat === "guides" || cat === "guide";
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

/* =========================
   Données de base
   ========================= */
const ALL_GUIDES = articles.filter(isWeGuide);

// Dictionnaire: état -> articles guides
const byState: Record<string, any[]> = {};
for (const a of ALL_GUIDES) {
  const states = getArticleStates(a);
  for (const s of states) {
    const key = s.trim();
    if (!byState[key]) byState[key] = [];
    byState[key].push(a);
  }
}
const STATE_LIST = Object.keys(byState).sort();

// Compteurs pour MapUSA
const countsByState = Object.fromEntries(
  STATE_LIST.map((s) => [s, byState[s]?.length ?? 0])
);

/* =========================
   Tri générique
   ========================= */
type SortMode = "date" | "popular";
const sortByMode = (arr: any[], mode: SortMode) => {
  if (mode === "popular") return [...arr].sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
  return [...arr].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
};

/* =========================
   QUIZ - “Quels États te correspondent ?”
   (scoring très simple, modifiable à loisir)
   ========================= */
type QuizKey = "climate" | "coast" | "city" | "budget" | "outdoors";
const QUIZ_QUESTIONS: Record<QuizKey, { label: string; options: string[] }> = {
  climate: { label: "Climat préféré", options: ["Chaud ☀️", "Tempéré 🌤️", "Froid ❄️"] },
  coast:   { label: "Proximité", options: ["Côte 🌊", "Intérieur 🏞️"] },
  city:    { label: "Cadre de vie", options: ["Grande ville 🏙️", "Nature 🌲", "Mix des deux ⚖️"] },
  budget:  { label: "Budget", options: ["Plutôt bas 💸", "Moyen 💵", "Élevé 💳"] },
  outdoors:{ label: "Outdoor", options: ["Randos / Parcs", "Plage", "Urbain / Musées"] },
};

// Mini base d’états pour scorer (ajoute les tiens au besoin)
const STATE_PROFILES: Record<string, { tags: string[] }> = {
  California: ["côte", "mix", "budget_haut", "climat_chaud", "plage", "urbain", "outdoor"],
  "New York": ["côte", "ville", "budget_haut", "climat_froid", "urbain"],
  Florida: ["côte", "climat_chaud", "plage", "budget_moyen", "mix"],
  Texas: ["intérieur", "climat_chaud", "budget_moyen", "mix", "outdoor"],
  Colorado: ["intérieur", "froid", "outdoor", "budget_moyen", "nature"],
  Washington: ["côte", "tempéré", "mix", "outdoor", "urbain"],
  Oregon: ["côte", "tempéré", "nature", "outdoor", "budget_moyen"],
  Massachusetts: ["côte", "froid", "urbain", "mix", "budget_haut"],
  "North Carolina": ["côte", "tempéré", "mix", "budget_moyen", "plage"],
  "Arizona": ["intérieur", "climat_chaud", "nature", "outdoor", "budget_bas"],
};

// map réponse -> tag de scoring
const answerToTags = (answers: Partial<Record<QuizKey, string>>): string[] => {
  const tags: string[] = [];
  switch (answers.climate) {
    case "Chaud ☀️": tags.push("climat_chaud"); break;
    case "Tempéré 🌤️": tags.push("tempéré"); break;
    case "Froid ❄️": tags.push("froid"); break;
  }
  switch (answers.coast) {
    case "Côte 🌊": tags.push("côte"); break;
    case "Intérieur 🏞️": tags.push("intérieur"); break;
  }
  switch (answers.city) {
    case "Grande ville 🏙️": tags.push("ville", "urbain"); break;
    case "Nature 🌲": tags.push("nature"); break;
    case "Mix des deux ⚖️": tags.push("mix"); break;
  }
  switch (answers.budget) {
    case "Plutôt bas 💸": tags.push("budget_bas"); break;
    case "Moyen 💵": tags.push("budget_moyen"); break;
    case "Élevé 💳": tags.push("budget_haut"); break;
  }
  switch (answers.outdoors) {
    case "Randos / Parcs": tags.push("outdoor"); break;
    case "Plage": tags.push("plage"); break;
    case "Urbain / Musées": tags.push("urbain"); break;
  }
  return tags;
};

function QuizStates({ onPick }: { onPick: (state: string) => void }) {
  const [answers, setAnswers] = React.useState<Partial<Record<QuizKey, string>>>({});
  const [results, setResults] = React.useState<string[]>([]);

  const setAnswer = (key: QuizKey, value: string) =>
    setAnswers((prev) => ({ ...prev, [key]: value }));

  const compute = () => {
    const wanted = answerToTags(answers);
    if (wanted.length === 0) {
      setResults([]);
      return;
    }
    const scored = Object.entries(STATE_PROFILES)
      .map(([state, prof]) => {
        const score = wanted.reduce(
          (acc, t) => acc + (prof.tags.includes(t) ? 1 : 0),
          0
        );
        return { state, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((x) => x.state);
    setResults(scored);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 mt-8">
      <div className="rounded-3xl border border-rose-200 bg-rose-50/60 p-4 md:p-5">
        <h2 className="text-xl font-extrabold text-slate-900">Quiz — Quels États te correspondent ?</h2>
        <p className="text-slate-600 text-sm mt-1">
          Choisis tes préférences, découvre des États qui matchent, puis explore nos guides détaillés.
        </p>

        <div className="grid md:grid-cols-2 gap-4 mt-4">
          {(Object.entries(QUIZ_QUESTIONS) as [QuizKey, { label: string; options: string[] }][]).map(([key, q]) => (
            <div key={key}>
              <p className="text-xs uppercase tracking-wide text-slate-500 mb-2">{q.label}</p>
              <div className="flex flex-wrap gap-2">
                {q.options.map((opt) => {
                  const active = answers[key] === opt;
                  return (
                    <button
                      key={opt}
                      onClick={() => setAnswer(key, opt)}
                      className={`px-3 py-1.5 rounded-full border text-sm ${
                        active
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-rose-50"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={compute}
            className="px-4 py-2 rounded-full bg-rose-600 text-white font-semibold hover:bg-rose-700"
          >
            Voir mes États
          </button>
          <button
            onClick={() => {
              setAnswers({});
              setResults([]);
            }}
            className="text-sm text-slate-600 underline"
          >
            Réinitialiser
          </button>
        </div>

        {results.length > 0 && (
          <div className="mt-4">
            <p className="text-xs uppercase tracking-wide text-slate-500 mb-2">Suggestions</p>
            <div className="flex flex-wrap gap-2">
              {results.map((st) => (
                <button
                  key={st}
                  onClick={() => onPick(st)}
                  className="px-3 py-1.5 rounded-full bg-white border border-rose-300 text-rose-700 text-sm hover:bg-rose-50"
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* =========================
   “Infos par État” — onglets thématiques
   (climat, coût de la vie, transports, sécurité, études/emploi)
   ========================= */
const INFO_TABS = [
  { key: "climat", label: "Climat" },
  { key: "cost", label: "Coût de la vie" },
  { key: "transport", label: "Transports" },
  { key: "securite", label: "Sécurité" },
  { key: "etudes", label: "Études/Emploi" },
] as const;
type InfoKey = typeof INFO_TABS[number]["key"];

// mapping simple: si un article contient un de ces mots (dans tags/subcats/…)
const infoMatchers: Record<InfoKey, string[]> = {
  climat: ["climat", "météo", "weather", "season"],
  cost: ["coût", "budget", "cost of living", "loyer", "salaire", "taxes"],
  transport: ["transport", "voiture", "permis", "bus", "metro", "train", "drive"],
  securite: ["sécurité", "safety", "crime"],
  etudes: ["études", "université", "emploi", "job", "work", "career"],
};

const matchInfoTab = (a: any, tab: InfoKey) => {
  const hay = (
    [
      ...(getTags(a) || []),
      a?.title,
      a?.excerpt,
      a?.description,
    ]
      .filter(Boolean)
      .join(" ")
  ).toLowerCase();
  return infoMatchers[tab].some((kw) => hay.includes(kw.toLowerCase()));
};

/* =========================
   Section insights par État
   ========================= */
function StateInsights({
  state,
  items,
}: {
  state: string;
  items: any[];
}) {
  const [tab, setTab] = React.useState<InfoKey>("climat");

  const perTab = React.useMemo(() => {
    const res: Record<InfoKey, any[]> = {
      climat: [],
      cost: [],
      transport: [],
      securite: [],
      etudes: [],
    };
    for (const it of items) {
      for (const k of Object.keys(res) as InfoKey[]) {
        if (matchInfoTab(it, k)) res[k].push(it);
      }
    }
    return res;
  }, [items]);

  const chips = INFO_TABS.map((t) => t.label);
  const selectedChip = INFO_TABS.find((t) => t.key === tab)?.label ?? chips[0];

  return (
    <section className="max-w-6xl mx-auto px-4 mt-8">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-lg font-bold text-rose-700">Infos — {state}</h3>
      </div>

      {/* Tabs/Chips */}
      <CategoryChips
        options={chips}
        selected={[selectedChip]}
        onChange={(arr) => {
          const picked = INFO_TABS.find((t) => arr.includes(t.label));
          if (picked) setTab(picked.key);
        }}
      />

      {/* Contenu */}
      <div className="mt-3">
        {perTab[tab].length > 0 ? (
          <ArticleCarousel
            items={toCarouselItems(perTab[tab])}
            showBadges={true}
            badgeMode="subOnly"
            badgePlacement="aboveTitle"
            showTitle={false}
            gap={20}
            autoPlayMs={0}
          />
        ) : (
          <p className="text-sm text-slate-600">
            Pas encore d’articles sur <strong>{INFO_TABS.find((t) => t.key === tab)?.label}</strong> pour {state}.
          </p>
        )}
      </div>
    </section>
  );
}

/* =========================
   Page principale
   ========================= */
export default function WeGuidePage() {
  const router = useRouter();
  const params = useSearchParams();

  const [activeState, setActiveState] = React.useState<string>(() => {
    const sp = params.get("state");
    // si l’URL précise un état et qu’on le connaît
    if (sp && STATE_LIST.includes(sp)) return sp;
    return "All";
  });

  // synchronise l’URL quand on choisit un état
  const selectState = (name: string) => {
    setActiveState(name);
    const url = new URL(window.location.href);
    url.searchParams.set("state", name);
    router.replace(url.toString());
    // scroll vers le bloc résultats
    setTimeout(() => {
      document.getElementById("weguide-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  // Articles du state sélectionné
  const guidesForState = React.useMemo(() => {
    if (activeState === "All") return [];
    return sortByMode(byState[activeState] ?? [], "date");
  }, [activeState]);

  // Articles “infos” (peuvent être rangés en info tabs)
  const infoItemsForState = React.useMemo(() => {
    if (activeState === "All") return [];
    return (byState[activeState] ?? []).filter((a) => true);
  }, [activeState]);

  return (
    <main className="pb-20">
      {/* Header */}
      <header className="max-w-6xl mx-auto px-4 pt-8">
        <p className="text-xs uppercase tracking-wide text-rose-600 mb-1">WeGuide</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Guides par États</h1>
        <p className="text-slate-700 mt-3 text-[15px] leading-relaxed">
          Choisis des États avec le quiz, explore la carte, puis ouvre nos guides et infos pratiques
          (climat, coût de la vie, transports, sécurité, études/emploi).
        </p>
      </header>

      {/* Quiz */}
      <QuizStates onPick={selectState} />

      {/* Carte + compteur */}
      <section className="relative max-w-7xl mx-auto mt-6 px-4 text-center">
        <MapUSA
          activeState={activeState}
          onSelect={selectState}
          countsByState={countsByState}
          exclude={[]}
          scrollTargetSelector="#weguide-results"
          scrollOffsetPx={85}
        />
      </section>

      {/* Résultats par État */}
      <section id="weguide-results" className="max-w-6xl mx-auto px-4 mt-8">
        {activeState === "All" ? (
          <p className="text-slate-600 text-sm text-center">
            Clique sur un État sur la carte ou choisis-en un via le quiz ci-dessus.
          </p>
        ) : (
          <>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900">
                {activeState} — Guides & Infos
              </h2>
              <button
                onClick={() => selectState("All")}
                className="text-xs text-slate-600 underline"
              >
                Réinitialiser
              </button>
            </div>

            {/* Carrousel de guides */}
            <section className="mb-8 min-h-[340px]">
              {guidesForState.length > 0 ? (
                <ArticleCarousel
                  items={toCarouselItems(guidesForState)}
                  title={`Guides — ${activeState}`}
                  showTitle={true}
                  showBadges={true}
                  badgeMode="subOnly"
                  badgePlacement="aboveTitle"
                  gap={20}
                  autoPlayMs={0}
                />
              ) : (
                <p className="text-sm text-slate-600">
                  Pas encore de guides pour <strong>{activeState}</strong>.
                </p>
              )}
            </section>

            {/* Infos thématiques par onglets (Climat, Coût, etc.) */}
            <StateInsights state={activeState} items={infoItemsForState} />

            {/* Grille d’articles du même État */}
            <section className="mt-8">
              {guidesForState.length > 0 && (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {guidesForState.slice(0, 15).map((a) => (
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
          </>
        )}
      </section>

      {/* CTA final */}
      <section className="max-w-6xl mx-auto px-4 mt-12">
        <div className="rounded-2xl bg-gradient-to-r from-rose-50 to-rose-100 border border-rose-200 p-5">
          <p className="text-slate-800">
            Tu vis dans un État et tu veux enrichir nos guides ?
            {" "}
            <Link href="/contact" className="text-rose-700 font-semibold underline underline-offset-4">
              Partage ton expérience
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
