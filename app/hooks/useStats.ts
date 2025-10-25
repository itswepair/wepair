"use client";

import { useEffect, useMemo, useState } from "react";

type Socials = { instagram: number; tiktok: number; youtube: number };

// si un article n'a pas destinations, on tente de deviner l'État depuis son titre
function guessDestinationsFromTitle(title: string): string[] {
  const map: Record<string, RegExp> = {
    "Maryland": /\bmaryland|annapolis|md|baltimore\b/i,
    "California": /\bcalifornia|los angeles|yosemite|sf|san francisco|la|san diego|sd|ca|palm springs\b/i,
    "New York": /\bnew york|nyc|hudson valley|brooklyn|manhattan|upper east side|upper west side\b/i,
    "Texas": /\btexas|austin|dallas|houston|san antonio|cowboy|tx\b/i,
    "Florida": /\bflorida|miami|orlando|key west|everglades|fl\b/i,
    "Colorado": /\bcolorado|denver|aspen\b/i,
    "DC": /\bdc|maison blanche|capitale|georgetown|washington dc|the mall\b/i,
    "Oregon": /\bportland|oregon|or\b/i,
    "Washington": /\bwashington|wa|seattle\b/i,
  };
  const hits = Object.entries(map)
    .filter(([, rx]) => rx.test(title))
    .map(([state]) => state);
  return hits.length ? hits : [];
}

export function useStats(allArticles: Array<{ category?: string; destinations?: string[] }>) {
  const [socials, setSocials] = useState<Socials>({ instagram: 0, tiktok: 0, youtube: 0 });
  const enriched = (allArticles ?? []).map(a => ({
  ...a,
  destinations: a.destinations?.length ? a.destinations : guessDestinationsFromTitle(a.title || a.slug || "")
}));

const { members, weguideCount, destinationsCount } = useStats(enriched);


  // 1) Externes : API socials
  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const res = await fetch("/api/socials", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as Socials;
        if (!cancel) setSocials(json);
      } catch (e) {
        // on garde 0 si ça échoue
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  // 2) Internes : depuis articles
  const weguideCount = useMemo(
    () => allArticles.filter(a => a.category === "weguide").length,
    [allArticles]
  );

  const destinationsCount = useMemo(() => {
    const set = new Set<string>();
    allArticles.forEach(a => a.destinations?.forEach(d => set.add(d)));
    return set.size;
  }, [allArticles]);

  
  
  const members = socials.instagram + socials.tiktok + socials.youtube;

  return { members, weguideCount, destinationsCount };
}
