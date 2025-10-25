import Link from "next/link";
import { articles } from "../data/articles";
import PhotoPost from "../components/PhotoPost";

export default function WeCarePage() {
  const wecare = articles.filter(a => a.category === "communauté");

  return (
    <main className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-ink text-center mb-10">
        WeShare – Communauté & Echanges
      </h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {wecare.map(a => (
          <Link key={a.slug} href={`/article/${a.slug}`}>
            <PhotoPost title={a.title} tag={a.tag} image={a.image} />
          </Link>
        ))}
      </div>
    </main>
  );
}
