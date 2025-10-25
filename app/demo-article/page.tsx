import ArticleLayout, { ArticleData } from "@/app/components/article/ArticleLayout";
import { calcReadTime } from "@/app/utils/calcReadTime";

export default function DemoArticlePage() {
  // Contenu HTML simple (tu peux générer depuis ton markdown si tu veux)
  const introHtml = `
    <p>Introduction courte — promesse du guide, contexte et ton de WePair.</p>
    <h2>Checklist express</h2>
    <ul>
      <li>Visa et documents</li>
      <li>Assurance & banque</li>
      <li>Budget & valise</li>
    </ul>
  `;

  const longText = `
    ${introHtml}
    <p>Conseils pratiques, paragraphes variés, etc. Ajoute des sections avec <code>&lt;h2&gt;</code> pour aérer.</p>
  `;

  const data: ArticleData = {
    title: "Se préparer : visa, valise & mental",
    category: "WeCare",
    subcategories: ["Se préparer", "Budget"],
    author: "WePair",
    date: "2025-10-22",
    cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80",
    readTimeMin: calcReadTime(longText),
    blocks: [
      { type: "text", html: introHtml },
      {
        type: "imagePair",
        left: { src: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80", caption: "Vie quotidienne" },
        right:{ src: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80", caption: "Préparatifs" },
      },
      { type: "pullquote", text: "Le meilleur bagage reste ton état d’esprit.", source: "WePair" },
      {
        type: "gallery",
        items: [
          { src: "https://images.unsplash.com/photo-1493246318656-5b8c29f0a39b?auto=format&fit=crop&w=800&q=80", caption: "Nature" },
          { src: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80", caption: "City break" },
          { src: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80", caption: "Cafés" },
        ],
      },
      { type: "text", html: "<h2>Conseils pratiques</h2><p>Utilise des intertitres courts et des listes pour aérer.</p>" },
    ],
    // html: longText, // si tu veux ignorer les blocks et juste afficher du HTML
  };

  return <ArticleLayout article={data} />;
}
