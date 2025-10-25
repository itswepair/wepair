// app/components/WeCookGrid.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  RECIPES,
  Recipe,
  Section, Kind, Origin,
  ALL_SECTIONS, ALL_KINDS, ALL_ORIGINS,
  SECTION_LABEL, KIND_LABEL, ORIGIN_LABEL,
} from '../components/data/recipes';            // ✅ bon chemin
import { RecipeCard } from './recettes';

/* ========= UI utils ========= */
function cn(...xs: Array<string | false | null | undefined>) {
  return xs.filter(Boolean).join(' ');
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'px-2.5 py-1 rounded-full text-[12px] border transition',
        active
          ? 'bg-rose-600 text-white border-rose-600'
          : 'bg-beige text-ink/90 border-rose-200 hover:bg-rose-50'
      )}
    >
      {children}
    </button>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        className={cn(
          'w-9 h-5 rounded-full border transition relative',
          checked ? 'bg-rose-600 border-rose-600' : 'bg-ink-200 border-ink-300'
        )}
        aria-hidden
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-beige transition',
            checked && 'tranink-x-4'
          )}
        />
      </span>
      <span className="text-[12px] text-ink/90">{label}</span>
    </label>
  );
}

/* ========= Page ========= */
type SortMode = 'relevance' | 'recent' | 'favorites';

export default function WeCookGrid() {
  // Facettes catégories
  const [sections, setSections] = useState<Set<Section>>(new Set());
  const [kinds, setKinds] = useState<Set<Kind>>(new Set());

  // Facettes avancées
  const [maxTime, setMaxTime] = useState<number | null>(null);
  const [maxBudget, setMaxBudget] = useState<1 | 2 | 3 | null>(null);
  const [origins, setOrigins] = useState<Set<Origin>>(new Set());
  const [healthyOnly, setHealthyOnly] = useState(false);
  const [minRating, setMinRating] = useState<number | null>(null);

  // Search + sort
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortMode>('relevance');

  // Favoris (localStorage "wecook:favs")
  const [favSet, setFavSet] = useState<Set<string>>(new Set());

  // Charge au montage
  useEffect(() => {
    try {
      const raw = localStorage.getItem('wecook:favs');
      if (raw) setFavSet(new Set(JSON.parse(raw)));
    } catch {}
  }, []);

  // 🔔 Ecoute les changements de favoris (même onglet + autres onglets)
  useEffect(() => {
    const reload = () => {
      try {
        const raw = localStorage.getItem('wecook:favs');
        setFavSet(new Set(raw ? JSON.parse(raw) : []));
      } catch {}
    };

    const customHandler = () => reload();
    window.addEventListener('wecook:favs:changed', customHandler);

    const storageHandler = (e: StorageEvent) => {
      if (e.key === 'wecook:favs') reload();
    };
    window.addEventListener('storage', storageHandler);

    return () => {
      window.removeEventListener('wecook:favs:changed', customHandler);
      window.removeEventListener('storage', storageHandler);
    };
  }, []);

  const resetAll = () => {
    setSections(new Set());
    setKinds(new Set());
    setMaxTime(null);
    setMaxBudget(null);
    setOrigins(new Set());
    setHealthyOnly(false);
    setMinRating(null);
    setQuery('');
    setSort('relevance');
  };

  const activeCount = useMemo(() => {
    let c = 0;
    if (sections.size) c++;
    if (kinds.size) c++;
    if (maxTime !== null) c++;
    if (maxBudget !== null) c++;
    if (origins.size) c++;
    if (healthyOnly) c++;
    if (minRating !== null) c++;
    if (query.trim()) c++;
    return c;
  }, [sections, kinds, maxTime, maxBudget, origins, healthyOnly, minRating, query]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = RECIPES.filter((r) => {
      if (sections.size && !sections.has(r.section)) return false;
      if (kinds.size && !r.kinds.some((k) => kinds.has(k))) return false;
      if (maxTime !== null && r.timeMinutes > maxTime) return false;
      if (maxBudget !== null && r.budget > maxBudget) return false;
      if (origins.size && !origins.has(r.origin)) return false;
      if (healthyOnly && !r.healthy) return false;
      if (minRating !== null && r.rating < minRating) return false;
      if (q) {
        const hay = [
          r.title,
          SECTION_LABEL[r.section],
          ...r.kinds.map((k) => KIND_LABEL[k]),
          ORIGIN_LABEL[r.origin],
          ...(r.tags || []),
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Tri
    if (sort === 'favorites') {
      list = list.sort((a, b) => {
        const fa = favSet.has(a.id) ? 1 : 0;
        const fb = favSet.has(b.id) ? 1 : 0;
        if (fb !== fa) return fb - fa;   // favoris d’abord
        return b.rating - a.rating;      // puis meilleure note
      });
    } else if (sort === 'recent') {
      list = list.sort((a, b) =>
        String((b as any).date ?? '').localeCompare(String((a as any).date ?? ''))
      );
    } else {
      list = list.sort((a, b) => b.rating - a.rating); // pertinence simple
    }

    return list;
  }, [sections, kinds, maxTime, maxBudget, origins, healthyOnly, minRating, query, sort, favSet]);

  const toggleSet = <T,>(setter: (s: Set<T>) => void, key: T) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <main className="pb-20">
      {/* Header — style WeTravel */}
      <header className="max-w-6xl mx-auto px-4 pt-8">
        <p className="text-xs uppercase tracking-wide text-rose-600 mb-1">WeCook</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">
          Cuisiner simple & partager sa culture
        </h1>
        <p className="text-ink/80 mt-3 text-[15px] leading-relaxed">
          Des idées rapides pour enfants, des classiques français et des recettes du monde.
          Filtre par section et type, puis affine avec le temps, le budget, l’origine, la note ou le mode healthy.
        </p>
      </header>

      {/* Filtres — 5 lignes */}
      <section className="max-w-6xl mx-auto px-4 mt-4 space-y-3">
        {/* 1) Sections */}
        <div>
          <p className="text-[11px] uppercase tracking-wide text-ink-500 mb-1">Sections</p>
          <div className="flex flex-wrap gap-2">
            {ALL_SECTIONS.map((s) => (
              <Chip
                key={s}
                active={sections.has(s)}
                onClick={() => toggleSet(setSections, s)}
              >
                {SECTION_LABEL[s]}
              </Chip>
            ))}
          </div>
        </div>

        {/* 2) Types */}
        <div>
          <p className="text-[11px] uppercase tracking-wide text-ink-500 mb-1">Types</p>
          <div className="flex flex-wrap gap-2">
            {ALL_KINDS.map((k) => (
              <Chip
                key={k}
                active={kinds.has(k)}
                onClick={() => toggleSet(setKinds, k)}
              >
                {KIND_LABEL[k]}
              </Chip>
            ))}
          </div>
        </div>

        {/* 3) Origine */}
        <div>
          <p className="text-[11px] uppercase tracking-wide text-ink-500 mb-1">Origine</p>
          <div className="flex flex-wrap gap-2">
            {ALL_ORIGINS.map((o) => (
              <Chip
                key={o}
                active={origins.has(o)}
                onClick={() => toggleSet(setOrigins, o)}
              >
                {ORIGIN_LABEL[o]}
              </Chip>
            ))}
          </div>
        </div>

        {/* 4) Temps / Budget / Note ≥ / Healthy */}
        <div className="grid gap-3 md:grid-cols-4">
          <div className="flex items-center gap-2">
            <label className="text-[11px] uppercase tracking-wide text-ink-500">Temps ≤</label>
            <select
              value={maxTime ?? ''}
              onChange={(e) => setMaxTime(e.target.value ? Number(e.target.value) : null)}
              className="px-3 py-2 text-[12px] border border-rose-200 rounded-full bg-beige w-full"
            >
              <option value="">Tous</option>
              <option value={10}>10 min</option>
              <option value={20}>20 min</option>
              <option value={30}>30 min</option>
              <option value={45}>45 min</option>
              <option value={60}>1 h</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-[11px] uppercase tracking-wide text-ink-500">Budget ≤</label>
            <select
              value={maxBudget ?? ''}
              onChange={(e) =>
                setMaxBudget(e.target.value ? (Number(e.target.value) as 1 | 2 | 3) : null)
              }
              className="px-3 py-2 text-[12px] border border-rose-200 rounded-full bg-beige w-full"
            >
              <option value="">Tous</option>
              <option value={1}>$</option>
              <option value={2}>$$</option>
              <option value={3}>$$$</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-[11px] uppercase tracking-wide text-ink-500">Note ≥</label>
            <select
              value={minRating ?? ''}
              onChange={(e) => setMinRating(e.target.value ? Number(e.target.value) : null)}
              className="px-3 py-2 text-[12px] border border-rose-200 rounded-full bg-beige w-full"
            >
              <option value="">Toutes</option>
              <option value={3}>3★</option>
              <option value={4}>4★</option>
              <option value={4.5}>4.5★</option>
            </select>
          </div>

          <div className="flex items-center">
            <Toggle checked={healthyOnly} onChange={setHealthyOnly} label="Healthy uniquement" />
          </div>
        </div>

        {/* 5) Recherche + Tri */}
        <div className="mt-1 flex items-center gap-2 justify-between flex-wrap">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une recette, un ingrédient, un tag…"
            className="px-3 py-2 text-[12px] border border-beige rounded-full bg-beige min-w-[260px] flex-1"
          />

          <div className="flex items-center gap-2">
            <label className="text-[11px] uppercase tracking-wide text-ink-500">Trier par</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              className="px-3 py-2 text-[12px] border border-beige rounded-full bg-beige"
            >
              <option value="relevance">Pertinence</option>
              <option value="recent">Plus récent</option>
              <option value="favorites">Favoris</option>
            </select>

            <button
              type="button"
              onClick={resetAll}
              className="px-3 py-2 text-[12px] rounded-full border border-rose-200 bg-beige text-rose-dark hover:bg-rose-50"
            >
              Réinitialiser{activeCount ? ` (${activeCount})` : ''}
            </button>
          </div>
        </div>
      </section>

      {/* Résultats — 4 colonnes */}
      <section id="wecook-results" className="max-w-6xl mx-auto px-4 mt-8">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-ink">Recettes</h2>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-4 text-ink/80">
            Aucun résultat avec ces filtres pour l’instant.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mt-4">
            {filtered.map((r: Recipe) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
