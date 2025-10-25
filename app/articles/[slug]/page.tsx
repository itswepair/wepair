// app/articles/[slug]/page.tsx
import { fetchArticleBySlug } from "@/lib/content/notion";

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const article = await fetchArticleBySlug(params.slug);

  if (!article) {
    return <div className="text-center py-20 text-ink-500">Article introuvable</div>;
  }

  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      {article.cover && (
        <img
          src={article.cover}
          alt={article.title}
          className="w-full h-80 object-cover rounded-3xl mb-6"
        />
      )}
      <h1 className="text-3xl font-bold mb-4">{article.title}</h1>
      {article.description && (
        <p className="text-ink/60 text-sm mb-6">{article.description}</p>
      )}
      <div
        className="prose prose-rose max-w-none"
        dangerouslySetInnerHTML={{ __html: article.body }}
      />
    </article>
  );
}
