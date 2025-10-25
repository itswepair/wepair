import { articles } from "../../data/articles"; // 👈 deux niveaux

interface ArticlePageProps {
  params: { slug: string };
}

export default function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = params;

  return (
    <article className="max-w-3xl mx-auto mt-10 px-4">
      <h1 className="text-3xl font-bold text-ink capitalize">{slug.replace("-", " ")}</h1>
      <p className="text-sm text-ink-500 mt-2">Publié par WePair · 8 min de lecture</p>
      <div className="mt-8 text-ink/80 leading-relaxed">
        <p>Contenu à venir pour l’article “{slug}”.</p>
        <p className="mt-4">Tu pourras bientôt y ajouter ton texte, des images et des sous-titres.</p>
      </div>
    </article>
  );
}
