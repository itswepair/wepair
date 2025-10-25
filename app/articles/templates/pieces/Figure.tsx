// /app/articles/templates/_pieces/Figure.tsx
import Image from "next/image";

export function Figure({
  src, alt, caption, priority = false, rounded = "rounded-2xl",
}: { src: string; alt: string; caption?: string; priority?: boolean; rounded?: string }) {
  return (
    <figure className="space-y-2">
      <div className={`overflow-hidden ${rounded} shadow`}>
        <Image src={src} alt={alt} width={1600} height={900} priority={priority} className="w-full h-auto object-cover" />
      </div>
      {caption && <figcaption className="text-sm text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}
