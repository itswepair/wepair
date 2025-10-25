export type RawArticle = {
  title?: string;
  slug?: string;
  cover?: string;
  image?: string;         // parfois nommé "image" dans le front-matter
  hero?: string;          // parfois "hero"
  excerpt?: string;
  description?: string;

  // catégorie principale (section du site)
  // ex: "wecare" | "weguide" | "wetravel" | "welive" | "wecook" | ...
  category?: string;
  section?: string;
  we?: string;

  // sous-catégories / tags
  subcategory?: string;   // ex: "week-end"
  subcats?: string[];
  categories?: string[];
  tags?: string[];
  tag?: string;           // ex: "Avant de partir" (WePost)

  // autres champs possibles
  date?: string;
  readingTime?: string | number;
  [key: string]: any;
};

export type CarouselItem = {
  title: string;
  slug: string;
  cover?: string;
  excerpt?: string;
  category?: string;        // catégorie principale (WeCare, WeGuide…)
  subcats?: string[];       // sous-catégories (ex: "week-end", "road trip")
  // on re-propage aussi pour compat éventuelle
  subcategory?: string;
  tag?: string;

  date?: string;
  readingTime?: string | number;
  [key: string]: any;
};

function pickCover(a: RawArticle): string | undefined {
  return a.cover || a.image || a.hero || undefined;
}

function pickExcerpt(a: RawArticle): string | undefined {
  return a.excerpt || a.description || undefined;
}

function pickCategory(a: RawArticle): string | undefined {
  const raw = a.category ?? a.section ?? a.we;
  return typeof raw === "string" ? raw.trim().toLowerCase() : undefined;
}

function pickSubcats(a: RawArticle): string[] {
  const list: any[] = [];

  // listes existantes
  if (Array.isArray(a.subcats)) list.push(...a.subcats);
  if (Array.isArray(a.categories)) list.push(...a.categories);
  if (Array.isArray(a.tags)) list.push(...a.tags);

  // champs unitaires
  if (a.subcategory) list.push(a.subcategory);
  if (a.tag) list.push(a.tag);

  // nettoyage + unicité en conservant la casse d’affichage
  const cleaned = list
    .filter(Boolean)
    .map((s) => s.toString().trim())
    .filter((s) => s.length > 0);

  return Array.from(new Set(cleaned));
}

/**
 * Transforme une liste d'articles hétérogènes en items homogènes pour le carrousel.
 * ✅ Export de valeur (runtime) pour que l'import fonctionne côté Next.
 */
export function toCarouselItems(articles: RawArticle[] = []): CarouselItem[] {
  return articles
    .filter(Boolean)
    .map((a) => ({
      title: String(a.title ?? ""),
      slug: String(a.slug ?? ""),
      cover: pickCover(a),
      excerpt: pickExcerpt(a),
      category: pickCategory(a),
      subcats: pickSubcats(a),
      // on re-propage aussi pour compat éventuelle (ArticleCarousel / Card)
      subcategory: a.subcategory,
      tag: a.tag,

      date: a.date,
      readingTime: a.readingTime,
      // on laisse passer d'autres props utiles si besoin
    }))
    // on évite les items sans slug/titre
    .filter((it) => it.slug && it.title);
}
