"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

/* ========= Types ========= */
type Item = {
  slug: string;
  title: string;
  image?: string;     // compat
  cover?: string;     // compat
  tag?: string;       // ancien champ
  category?: string;  // "wecare" | "weguide" | "wetravel" | ...
  subcats?: string[];
  subcat?: string;
  href?: string;
};

export type BadgeMode = "both" | "subOnly" | "catOnly";
export type BadgePlacement = "topLeft" | "aboveTitle";

/* ========= Libelles & Couleurs ========= */
const CAT_LABELS: Record<string, string> = {
  wecare: "WeCare",
  weguide: "WeGuide",
  wetravel: "WeTravel",
  welive: "WeLive",
  wecook: "WeCook",
  wepost: "WePost",
};

const CAT_COLOR: Record<string, string> = {
  wecare: "bg-rose-dark",
  weguide: "bg-rose-dark",
  wetravel: "bg-rose-dark",
  welive: "bg-rose-dark",
  wecook: "bg-rose-dark",
  wepost: "bg-rose-dark",
};

const SUB_COLOR: Record<string, { bg: string; text: string }> = {
  wecare: { bg: "bg-rose-dark", text: "text-white" },
  weguide: { bg: "bg-rose-dark", text: "text-white" },
  wetravel: { bg: "bg-rose-dark", text: "text-white" },
  welive: { bg: "bg-rose-dark", text: "text-white" },
  wecook: { bg: "bg-rose-dark", text: "text-white" },
  wepost: { bg: "bg-rose-dark", text: "text-white" },
};

/* ========= Helpers ========= */
function prettyCategory(raw?: string) {
  if (!raw) return "";
  const k = raw.trim().toLowerCase();
  return CAT_LABELS[k] ?? raw;
}
function getCoverSrc(item: Item) {
  return item.image || item.cover || "";
}
function getSubcatLabel(item: Item) {
  if (Array.isArray(item.subcats) && item.subcats.length > 0) return String(item.subcats[0]);
  if (item.subcat) return String(item.subcat);
  if (item.tag) return String(item.tag);
  return "";
}

/* ========= Carte ========= */
function Card({
  item,
  showBadges,
  badgeMode = "both",
  badgePlacement = "topLeft",
  showTitle = true,
}: {
  item: Item;
  showBadges: boolean;
  badgeMode?: BadgeMode;
  badgePlacement?: BadgePlacement;
  showTitle?: boolean;
}) {
  const href = item.href || `/article/${encodeURIComponent(item.slug)}`;
  const cover = getCoverSrc(item);
  const rawCat = (item.category || "").toString().trim().toLowerCase();
  const cat = prettyCategory(rawCat);
  const sub = getSubcatLabel(item);

  const catClass = CAT_COLOR[rawCat] || "bg-rose-dark";
  const subPalette = SUB_COLOR[rawCat] || { bg: "bg-rose-dark", text: "text-white" };

  // si on place les badges "au-dessus du titre", forcer l'affichage du titre
  const showTitleComputed = showTitle || badgePlacement === "aboveTitle";

  return (
    <Link
      href={href}
      className="not-prose block relative group overflow-hidden rounded-2xl shadow-md"
      style={{ width: "230px", height: "300px" }}
      prefetch={false}
    >
      {cover ? (
        <img
          src={cover}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="w-full h-full grid place-items-center bg-beige text-ink/60 text-xs">
          No image
        </div>
      )}

      {/* Overlay + contenu */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent flex flex-col justify-end p-3 text-white">
        {/* Badges */}
        {showBadges && (cat || sub) && (
          <>
            {badgePlacement === "topLeft" ? (
              <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-2">
                {badgeMode !== "subOnly" && cat && (
                  <span className={`text-[10px] font-semibold uppercase tracking-widest ${catClass} text-white rounded-full px-2.5 py-0.5 backdrop-blur`}>
                    {cat}
                  </span>
                )}
                {badgeMode !== "catOnly" && sub && (
                  <span className={`text-[10px] font-medium ${subPalette.bg} ${subPalette.text} rounded-full px-2.5 py-0.5 backdrop-blur`}>
                    {sub}
                  </span>
                )}
              </div>
            ) : (
              <div className="z-10 mb-2 flex flex-wrap gap-2">
                {badgeMode !== "subOnly" && cat && (
                  <span className={`text-[10px] font-semibold uppercase tracking-widest ${catClass} text-white rounded-full px-2.5 py-0.5 backdrop-blur`}>
                    {cat}
                  </span>
                )}
                {badgeMode !== "catOnly" && sub && (
                  <span className={`text-[10px] font-medium ${subPalette.bg} ${subPalette.text} rounded-full px-2.5 py-0.5 backdrop-blur`}>
                    {sub}
                  </span>
                )}
              </div>
            )}
          </>
        )}

        {/* Titre */}
        {showTitleComputed && (
          <h4 className="!text-white text-sm font-semibold leading-snug line-clamp-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
            {item.title}
          </h4>
        )}
      </div>
    </Link>
  );
}

/* ========= Carousel ========= */
export default function ArticleCarousel({
  items,
  initialIndex = 0,
  gap = 16,
  autoPlayMs = 0,
  title = "Articles récents",
  showTitle = true,
  showBadges = false,
  badgeMode = "both",
  badgePlacement = "topLeft",
  className = "",
}: {
  items: Item[];
  initialIndex?: number;
  gap?: number;
  autoPlayMs?: number;
  title?: string;
  showTitle?: boolean;
  showBadges?: boolean;
  badgeMode?: BadgeMode;
  badgePlacement?: BadgePlacement;
  className?: string;
}) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const loopItems = useMemo(() => [...items, ...items, ...items], [items]);
  const base = items.length;
  const [index, setIndex] = useState(initialIndex + base);

  const cardWidth = 230;

  const scrollToIndex = (i: number) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const offset = i * (cardWidth + gap);
    vp.scrollTo({ left: offset, behavior: "smooth" });
  };

  useEffect(() => {
    scrollToIndex(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, gap]);

  useEffect(() => {
    const onResize = () => scrollToIndex(index);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!autoPlayMs) return;
    const id = setInterval(() => setIndex((i) => i + 1), autoPlayMs);
    return () => clearInterval(id);
  }, [autoPlayMs]);

  const prev = () => setIndex((i) => i - 1);
  const next = () => setIndex((i) => i + 1);

  return (
    <section className={className}>
      {showTitle && (
        <h3 className="text-xl font-bold text-rose-dark mb-4 text-center">
          {title}
        </h3>
      )}

      <div className="relative">
        {/* Flèches (mêmes styles que ton autre carousel) */}
        <button
          onClick={prev}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 rounded-full border border-ink/15 bg-beige px-3 py-2 text-sm font-medium text-rose-dark hover:bg-rose-light transition"
          aria-label="Précédent"
        >
          ‹
        </button>
        <button
          onClick={next}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 rounded-full border border-ink/15 bg-beige px-3 py-2 text-sm font-medium text-rose-dark hover:bg-rose-light transition"
          aria-label="Suivant"
        >
          ›
        </button>

        {/* Piste */}
        <div ref={viewportRef} className="overflow-hidden" style={{ scrollBehavior: "smooth" }}>
          <div className="flex" style={{ gap: `${gap}px`, width: "max-content" }}>
            {loopItems.map((it, i) => (
              <div key={`${it.slug}-${i}`} style={{ flex: "0 0 auto" }}>
                <Card
                  item={it}
                  showBadges={showBadges}
                  badgeMode={badgeMode}
                  badgePlacement={badgePlacement}
                  showTitle={showTitle}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
