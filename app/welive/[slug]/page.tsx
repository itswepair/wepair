// app/event/[slug]/page.tsx
import { events } from "../../data/events";

export default function EventDetail({ params }: { params: { slug: string } }) {
  const ev = events.find(e => e.slug === decodeURIComponent(params.slug));
  if (!ev) return <div className="max-w-3xl mx-auto p-6">Évènement introuvable.</div>;

  return (
    <article className="max-w-3xl mx-auto p-6">
      {ev.cover && (
        <img src={ev.cover} alt={ev.title} className="w-full h-64 object-cover rounded-2xl mb-4" />
      )}
      <h1 className="text-3xl font-bold text-ink">{ev.title}</h1>
      <p className="mt-1 text-sm text-ink-500">
        {new Date(ev.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        {ev.city ? ` • ${ev.city}` : ""} {ev.state ? ` (${ev.state})` : ""}
      </p>
      {ev.venue && <p className="mt-1 text-sm text-ink-500">Lieu : {ev.venue}</p>}
      <p className="mt-4 text-ink/80">{ev.description ?? "Plus d'informations à venir."}</p>
    </article>
  );
}
