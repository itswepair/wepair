// components/ArticleCard.tsx
import Link from "next/link";
import Image from "next/image";
import type { CarouselItem } from "@/utils/toCarouselItems";

const CAT_LABELS: Record<string, string> = {
  wecare: "WeCare",
  weguide: "WeGuide",
  wetravel: "WeTravel",
  welive: "WeLive",
  wecook: "WeCook",
  wepost: "WePost",
};

const CAT_COLOR: Record<string, string> = {
  wecare: "bg-rose-600/90",
  weguide: "bg-sky-600/90",
  wetravel: "bg-emerald-600/90",
  welive: "bg-violet-600/90",
  wecook: "bg-amber-600/90",
  wepost: "bg-ink-700/90",
};

function prettyCategory(raw?: string) {
  if (!raw) return "";
  const k = raw.trim().toLowerCase();
  return CAT_LABELS[k] ?? raw;
}

export type ArticleCardProps = {
  item: CarouselItem;
  showTitle?: boolean;   // affiche le titre en bas de l’image
  showBadges?: boolean;  // affiche la bulle catégorie + sous-catégorie en haut gauche
  hrefBuilder?: (slug: string, item: CarouselItem) => string; // personnaliser l’URL si besoin
  className?: string;
  imgAspectClass?: string; // ex: "h-64" | "aspect-[4/3]" etc.
};

export default function ArticleCard({
  item,
  showTitle = true,
  showBadges = false,
  hrefBuilder,
  className = "",
  imgAspectClass = "h-64",
}: ArticleCardProps) {
  // ✅ Option 1 : route uniformisée vers /article/${slug}
  const href = hrefBuilder ? hrefBuilder(item.slug, item) : `/article/${item.slug}`;

  // ✅ Catégorie lisible + couleur par section
  const categoryLabel = prettyCategory(item.category);
  const catKey = (item.category || "").trim().toLowerCase();
  const catClass = CAT_COLOR[catKey] || "bg-rose-600/90";

  // ✅ Fallback sous-catégorie: subcats[0] -> subcat -> tag
  const sub =
    (Array.isArray(item.subcats) && item.subcats.length > 0 && item.subcats[0]) ||
    (item as any).subcat ||
    (item as any).tag ||
    undefined;

  // ✅ Fallback image: cover -> image
  const coverSrc = item.cover || (item as any).image;

  return (
    <Link href={href} className={`block group ${className}`} prefetch={false}>
      <div className="relative overflow-hidden rounded-3xl bg-ink-100 shadow-sm">
        {/* image */}
        <div className={`relative w-full ${imgAspectClass}`}>
          {coverSrc ? (
            <Image
              src={coverSrc}
              alt={item.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
              className="object-cover"
              priority={false}
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center bg-ink-200 text-ink-500 text-xs">
              No image
            </div>
          )}
          {/* overlay dégradé */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
        </div>

        {/* 🏷️ Badges (catégorie + sous-catégorie) */}
        {showBadges && (categoryLabel || sub) && (
          <div className="absolute top-3 left-3 z-10 flex max-w-[90%] flex-wrap gap-2">
            {categoryLabel && (
              <span className={`rounded-full ${catClass} px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur`}>
                {categoryLabel}
              </span>
            )}
            {sub && (
              <span className="rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                {sub}
              </span>
            )}
          </div>
        )}

        {/* Titre */}
        {showTitle && (
          <div className="absolute bottom-3 left-4 right-4 z-10">
            <h4 className="text-white text-lg font-extrabold leading-tight drop-shadow">
              {item.title}
            </h4>
            {/* petit tiret décoratif */}
            <div className="mt-2 h-1 w-6 rounded-full bg-beige/80" />
          </div>
        )}
      </div>
    </Link>
  );
}
