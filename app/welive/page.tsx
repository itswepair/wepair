"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { events as allEvents } from "../data/events";
import WeLiveCalendar from "../components/WeLiveCalendar";
import CategoryChips from "../components/CategoryChips";

/* ===============================================
   Helpers
   =============================================== */
// -- helper slug --
const sluggify = (s: string) =>
  s
    .toString()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

// on s'assure que chaque event a un slug
const eventsWithSlug = allEvents.map((e) => ({
  ...e,
  slug: e.slug ?? sluggify(`${e.title}-${e.date ?? ""}`),
}));

const CATEGORIES = ["Culture", "Sport", "Nature", "Rencontres", "Bénévolat"] as const;
type CatKey = typeof CATEGORIES[number];

const REGIONS = ["Toutes", "Northeast", "South", "Midwest", "West"] as const;
type RegionKey = typeof REGIONS[number];

/** mapping de couleurs */
const CAT_COLORS: Record<CatKey, { bg: string; text: string }> = {
  Culture: { bg: "bg-sky-100", text: "text-sky-700" },
  Sport: { bg: "bg-emerald-100", text: "text-emerald-700" },
  Nature: { bg: "bg-lime-100", text: "text-lime-700" },
  Rencontres: { bg: "bg-rose-100", text: "text-rose-700" },
  Bénévolat: { bg: "bg-amber-100", text: "text-amber-700" },
};

const matchCategory = (ev: any, cat: string) => {
  const hay = `${ev.category ?? ""} ${ev.tags ?? ""}`.toLowerCase();
  return hay.includes(cat.toLowerCase());
};

/* ===============================================
   Mock — Évènements communautaires
   =============================================== */
type CommunityEvent = {
  id: string;
  title: string;
  date: string;
  state: string;
  place: string;
  category: CatKey;
  host: string;
  participants: number;
  cover: string;
};
const COMMUNITY_EVENTS: CommunityEvent[] = [
  {
    id: "c1",
    title: "Picnic des Au Pairs à Central Park",
    date: "2025-11-02",
    state: "New York",
    place: "Central Park, NYC",
    category: "Rencontres",
    host: "Emma 🇫🇷",
    participants: 17,
    cover:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "c2",
    title: "Randonnée dans les Blue Ridge Mountains",
    date: "2025-11-10",
    state: "North Carolina",
    place: "Blue Ridge Parkway",
    category: "Nature",
    host: "Daniel 🇩🇪",
    participants: 9,
    cover:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "c3",
    title: "Tournoi de volley au bord de la plage",
    date: "2025-11-23",
    state: "California",
    place: "Santa Monica Beach",
    category: "Sport",
    host: "Lina 🇪🇸",
    participants: 14,
    cover:
      "https://images.unsplash.com/photo-1520962918287-7448c2878f65?auto=format&fit=crop&w=800&q=80",
  },
];

/* ===============================================
   Formulaire — Soumettre un évènement
   =============================================== */
function SubmitEventForm() {
  const [data, setData] = React.useState({
    title: "",
    date: "",
    state: "",
    category: "",
    description: "",
  });
  const [submitted, setSubmitted] = React.useState(false);

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setData((d) => ({ ...d, [e.target.name]: e.target.value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // simulate validation + moderation
    if (!data.title || !data.date || !data.category) {
      alert("Merci de remplir au minimum le titre, la date et la catégorie.");
      return;
    }
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <section className="max-w-6xl mx-auto mt-12 px-4">
      <h2 className="text-xl font-bold text-slate-900 mb-3">Soumettre un évènement</h2>
      <p className="text-sm text-slate-600 mb-4">
        Tu veux organiser une sortie entre au pairs, proposer une activité ou un évènement culturel ?
        Remplis ce formulaire — ton évènement sera vérifié avant publication.
      </p>

      {submitted ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-emerald-800 text-sm">
          ✅ Merci ! Ton évènement a été soumis à l’équipe de modération.
        </div>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            name="title"
            placeholder="Titre de l’évènement"
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
            value={data.title}
            onChange={onChange}
            required
          />
          <input
            type="date"
            name="date"
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
            value={data.date}
            onChange={onChange}
            required
          />
          <input
            type="text"
            name="state"
            placeholder="État / Ville"
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
            value={data.state}
            onChange={onChange}
          />
          <select
            name="category"
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
            value={data.category}
            onChange={onChange}
            required
          >
            <option value="">Catégorie</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <textarea
            name="description"
            placeholder="Description (facultatif)"
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm sm:col-span-2"
            rows={4}
            value={data.description}
            onChange={onChange}
          />
          <button
            type="submit"
            className="sm:col-span-2 w-fit px-5 py-2 rounded-full bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700"
          >
            Envoyer
          </button>
        </form>
      )}
    </section>
  );
}

/* ===============================================
   Page principale WeLive
   =============================================== */
export default function WeLivePage() {
  const router = useRouter();

  const [cats, setCats] = React.useState<string[]>([]);
  const [region, setRegion] = React.useState<string>("Toutes");

  const filtered = React.useMemo(() => {
    let list = eventsWithSlug;
    if (cats.length > 0) list = list.filter((ev) => cats.some((c) => matchCategory(ev, c)));
    if (region !== "Toutes") list = list.filter((ev) => ev.region === region);
    return list;
  }, [cats, region]);

  // gestion “intéressé”
  const [interested, setInterested] = React.useState<Record<string, boolean>>({});
  const toggleInterested = (id: string) =>
    setInterested((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <main className="pb-20">
      {/* Header */}
      <header className="max-w-6xl mx-auto px-4 pt-8">
        <p className="text-xs uppercase tracking-wide text-rose-600 mb-1">WeLive</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Agenda social & culturel
        </h1>
        <p className="text-slate-700 mt-3 text-[15px] leading-relaxed">
          Découvre les évènements culturels, festivals, concerts, jours fériés et sorties communautaires
          entre Au Pairs, partout aux États-Unis.
        </p>
      </header>

      {/* Filtres */}
      <section className="max-w-6xl mx-auto px-4 mt-6">
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">Catégories</p>
            <CategoryChips options={[...CATEGORIES]} selected={cats} onChange={setCats} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">Région / État</p>
            <CategoryChips
              options={[...REGIONS]}
              selected={[region]}
              onChange={(arr) => setRegion(arr[0] ?? "Toutes")}
            />
          </div>
        </div>
      </section>

      {/* Calendrier interactif */}
      <section className="max-w-7xl mx-auto mt-8 px-4">
        <WeLiveCalendar
          events={filtered}
          startOn="monday"
          monthsAhead={3}
          categoryColors={{
            Culture: CAT_COLORS.Culture,
            Sport: CAT_COLORS.Sport,
            Nature: CAT_COLORS.Nature,
            Rencontres: CAT_COLORS.Rencontres,
            Bénévolat: CAT_COLORS.Bénévolat,
            default: { bg: "bg-slate-100", text: "text-slate-700" },
          }}
          maxCardsPerDay={2}
          // 👇 NEW: ouvre la page détail au clic
          onEventClick={(ev: any) => {
            const slug = ev.slug ?? sluggify(`${ev.title}-${ev.date ?? ""}`);
            router.push(`/event/${encodeURIComponent(slug)}`);
          }}
        />
      </section>

      {/* Évènements communautaires */}
      <section className="max-w-6xl mx-auto px-4 mt-12">
        <h2 className="text-xl font-bold text-slate-900 mb-3">Évènements communautaires</h2>
        <p className="text-sm text-slate-600 mb-4">
          Retrouve ici les sorties et activités proposées directement par les membres.
        </p>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {COMMUNITY_EVENTS.map((ev) => {
            const col = CAT_COLORS[ev.category];
            return (
              <div
                key={ev.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm flex flex-col"
              >
                <img src={ev.cover} alt={ev.title} className="h-40 w-full object-cover" />
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${col.bg} ${col.text}`}
                    >
                      {ev.category}
                    </span>
                    <h4 className="text-slate-900 font-semibold mt-2">{ev.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {ev.date} • {ev.place}
                    </p>
                    <p className="text-xs text-slate-600 mt-2">
                      Organisé par {ev.host} • {ev.participants} participants
                    </p>
                  </div>
                  <button
                    onClick={() => toggleInterested(ev.id)}
                    className={`mt-3 px-3 py-2 rounded-full text-sm font-semibold transition ${
                      interested[ev.id]
                        ? "bg-rose-600 text-white hover:bg-rose-700"
                        : "bg-rose-100 text-rose-700 hover:bg-rose-200"
                    }`}
                  >
                    {interested[ev.id] ? "✔️ Intéressé" : "Je participe 👋"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Soumettre un évènement */}
      <SubmitEventForm />

      {/* Notifications personnalisées (démo front) */}
      <section className="max-w-6xl mx-auto mt-12 px-4">
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5">
          <h3 className="text-lg font-bold text-rose-700 mb-1">Notifications personnalisées 🔔</h3>
          <p className="text-sm text-slate-700">
            Reçois une alerte lorsqu’un évènement est créé dans ton État ou ta région.
          </p>
          <button
            onClick={() =>
              alert("Tu recevras une notification dès qu’un évènement sera proche de toi !")
            }
            className="mt-3 px-4 py-2 rounded-full bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700"
          >
            Activer les notifications
          </button>
        </div>
      </section>

      {/* CTA final */}
      <section className="max-w-6xl mx-auto px-4 mt-12">
        <div className="rounded-2xl bg-gradient-to-r from-rose-50 to-rose-100 border border-rose-200 p-5">
          <p className="text-slate-800">
            Tu veux rejoindre l’équipe qui organise des évènements WeLive ?{" "}
            <Link
              href="/contact"
              className="text-rose-700 font-semibold underline underline-offset-4"
            >
              Contacte-nous
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
