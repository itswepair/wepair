'use client';
type Props = { title: string; date: string; location: string; image: string };

export default function EventCard({ title, date, location, image }: Props) {
  return (
    <div className="relative rounded-3xl overflow-hidden shadow-sm">
      <img src={image} alt={title} className="h-64 w-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-4">
        <h4 className="text-white text-base font-semibold">{title}</h4>
        <p className="text-white/90 text-sm">{date} · {location}</p>
      </div>
    </div>
  );
}
