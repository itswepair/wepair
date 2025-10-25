// app/data/events.ts
export type WeLiveEvent = {
  slug: string;
  title: string;
  date: string;        // ISO string "2025-11-26"
  city?: string;
  state: string;       // ex: "Maryland", "California", "New York"
  category: "Concert" | "Fête" | "National" | "Sport" | "Festival" | "Autre";
  venue?: string;
  cover?: string;
  description?: string;
};

export const events: WeLiveEvent[] = [
  {
    slug: "thanksgiving-2025",
    title: "Thanksgiving (US)",
    date: "2025-11-27",
    state: "National",
    category: "Fête",
    cover: "https://images.unsplash.com/photo-1605979979035-7f6b9d24d782?q=80&w=1200&auto=format&fit=crop",
    description: "Fête nationale avec repas traditionnel (turkey, pumpkin pie…).",
  },
  {
    slug: "baltimore-christmas-market",
    title: "Christmas Village in Baltimore",
    date: "2025-12-05",
    city: "Baltimore",
    state: "Maryland",
    category: "Festival",
    cover: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1200&auto=format&fit=crop",
  },
  {
    slug: "nyc-new-year-eve",
    title: "New Year’s Eve – Times Square",
    date: "2025-12-31",
    city: "New York",
    state: "New York",
    category: "Fête",
    cover: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1200&auto=format&fit=crop",
  },
  {
    slug: "coachella-2026-weekend1",
    title: "Coachella – Weekend 1",
    date: "2026-04-10",
    city: "Indio",
    state: "California",
    category: "Concert",
    cover: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1200&auto=format&fit=crop",
  },
  {
    slug: "superbowl-2026",
    title: "Super Bowl",
    date: "2026-02-08",
    state: "California",
    category: "Sport",
  },
];
