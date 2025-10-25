'use client';

type Props = { title: string; tag: string; image: string; href?: string };

export default function PhotoPost({ title, tag, image, href }: Props) {
  const Card = (
    <div className="relative group overflow-hidden rounded-3xl shadow-sm">
      <img
        src={image}
        alt={title}
        className="h-80 w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent flex flex-col justify-end p-6">
        <span className="text-[11px] font-semibold uppercase tracking-widest bg-beige/80 text-rose-dark rounded-full px-3 py-0.5 self-start mb-2">
          {tag}
        </span>
        <h3 className="text-white text-xl font-semibold leading-snug drop-shadow-md">{title}</h3>
      </div>
    </div>
  );

  return href ? <a href={href}>{Card}</a> : Card;
}

