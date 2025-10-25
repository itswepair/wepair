// app/components/recettes.tsx
'use client';

import React from 'react';
import Image from 'next/image';
import type { Recipe } from '../components/data/recipes'; // (garde ce chemin)
import heart from '@/public/icons/heart.svg';
import heartFilled from '@/public/icons/heart-filled.svg';

/* ---------- helpers ---------- */
function formatLabel(label: string) {
  const clean = label.replace(/-/g, ' ').trim();           // remplace les tirets par des espaces
  return clean.charAt(0).toUpperCase() + clean.slice(1);   // met une majuscule au début
}

/* ---------- UI bits ---------- */
export function BudgetPills({ level }: { level: 1 | 2 | 3 }) {
  return (
    <div className="flex items-center gap-1" aria-label={`Budget ${'$'.repeat(level)}`}>
      {Array.from({ length: level }).map((_, i) => (
        <span key={i} className="text-xs">$</span>
      ))}
    </div>
  );
}

export function HealthyBadge({ healthy }: { healthy: boolean }) {
  if (!healthy) return null;
  return (
    <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
      Healthy
    </span>
  );
}

export function Rating({ value }: { value: number }) {
  return (
    <span className="text-sm flex items-center gap-1" aria-label={`Note ${value}`}>
      <span>⭐</span> {value.toFixed(1)}
    </span>
  );
}

/* ---------- favoris ---------- */
function useFavorites() {
  const KEY = 'wecook:favs';
  const [set, _set] = React.useState<Set<string>>(new Set());

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) _set(new Set(JSON.parse(raw)));
    } catch {}
  }, []);

  const toggle = React.useCallback((id: string) => {
    _set(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      try {
        localStorage.setItem(KEY, JSON.stringify(Array.from(next)));
        window.dispatchEvent(new CustomEvent('wecook:favs:changed'));
      } catch {}
      return next;
    });
  }, []);

  const has = React.useCallback((id: string) => set.has(id), [set]);

  return { has, toggle };
}

/* ---------- card ---------- */
export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { has, toggle } = useFavorites();
  const isFav = has(recipe.id);

  return (
    <article className="group relative rounded-2xl border border-rose-200 overflow-hidden bg-white hover:shadow-sm transition h-full">
      {/* image */}
      <div className="aspect-[4/3] bg-rose-50/50 relative">
        {/* cœur favoris (haut droite) */}
        <button
          type="button"
          onClick={() => toggle(recipe.id)}
          aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          aria-pressed={isFav}
          className="absolute top-3 right-3 inline-flex items-center justify-center w-9 h-9 rounded-full border border-rose-200 bg-white/90 backdrop-blur hover:bg-white shadow-sm transition"
          title={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        >
          <Image src={isFav ? heartFilled : heart} alt="" width={20} height={20} className="text-rose-600" />
        </button>
      </div>

      {/* contenu (on réserve la place pour la barre du bas) */}
      <div className="p-6 pb-24">
        <h3 className="text-lg font-semibold leading-snug text-slate-900 group-hover:underline">
          {recipe.title}
        </h3>

        {/* méta */}
        <div className="mt-2 flex items-center gap-3 text-[13px] text-slate-600">
          <span>{recipe.timeMinutes} min</span>
          <span>•</span>
          <BudgetPills level={recipe.budget} />
          <HealthyBadge healthy={recipe.healthy} />
        </div>

        {/* tags (affichés sans tirets) */}
        {recipe.tags?.length ? (
          <div className="mt-3 flex flex-wrap items-center justify-start gap-2">
            {recipe.tags.slice(0, 3).map((t) => (
              <span
                key={t}
                className="text-[12px] px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200"
                title={formatLabel(t)}
              >
                {formatLabel(t)}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {/* barre fixe basse : note (gauche) + CTA (droite) */}
      <div className="absolute inset-x-0 bottom-0 px-6 py-4 flex items-center justify-between">
        <div className="text-slate-800">
          <Rating value={recipe.rating} />
        </div>
        <button
          type="button"
          className="px-5 h-11 rounded-full border border-rose-200 bg-white text-[15px] font-medium text-rose-700 hover:bg-rose-50"
        >
          Voir la recette
        </button>
      </div>
    </article>
  );
}
