"use client";

import Image from "next/image";
import React from "react";
import { lora } from "../../fonts.ts"; // ✅ police importée d'un module neutre

// ---- Types ----
export type ArticleBlock =
  | { type: "text"; html: string }
  | { type: "image"; src: string; alt?: string; caption?: string }
  | {
      type: "imagePair";
      left: { src: string; alt?: string; caption?: string };
      right: { src: string; alt?: string; caption?: string };
    }
  | { type: "pullquote"; text: string; source?: string }
  | { type: "gallery"; items: Array<{ src: string; alt?: string; caption?: string }> };

export type ArticleData = {
  title: string;
  slug?: string;
  cover?: string;
  category?: string;
  subcategories?: string[];  
  author?: string;
  date?: string;           // "YYYY-MM-DD"
  readTimeMin?: number;
  blocks?: ArticleBlock[]; // soit blocks...
  html?: string;           // ... soit html simple
};

/** Wrapper typographique réutilisable (facultatif) */
export function ArticlesTypography({ children }: { children: React.ReactNode }) {
  return <div className={`${lora.className} prose max-w-4xl mx-auto py-10`}>{children}</div>;
}

/** Layout d'article complet */
export default function ArticleLayout({ article }: { article: ArticleData }) {
  const {
    title,
    cover,
    category,
    subcategories = [],  // ex: ["Se préparer", "Budget"]
    author,
    date,
    readTimeMin,
    blocks = [],
    html,
  } = article;

  return (
    <article className={`${lora.className} max-w-3xl mx-auto px-4 sm:px-6 py-10`}>
      {/* Header / catégories */}
      <header className="mb-4">
        <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wide">
          {category && (
            <span className="inline-flex items-center rounded-full border border-rose-light bg-rose-light px-2 py-1 text-rose-dark">
              {category}
            </span>
          )}
          {subcategories.map((s) => (
            <span
              key={s}
              className="inline-flex items-center rounded-full border border-beige bg-beige px-2 py-1 text-ink/60"
            >
              {s}
            </span>
          ))}
        </div>

        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold leading-tight text-ink">
          {title}
        </h1>

        {(author || date || readTimeMin) && (
          <p className="mt-2 text-xs uppercase tracking-wide text-ink/60 flex flex-wrap gap-2">
            {author && <span>par {author}</span>}
            {author && (date || readTimeMin) ? <span>•</span> : null}
            {date && <span>{formatDate(date)}</span>}
            {date && readTimeMin ? <span>•</span> : null}
            {typeof readTimeMin === "number" && <span>{readTimeMin} min</span>}
          </p>
        )}
      </header>

      {/* Cover */}
      {cover && (
        <div className="rounded-3xl overflow-hidden shadow-sm mb-8">
          <Image
            src={cover}
            alt=""
            width={1600}
            height={900}
            className="w-full h-auto object-cover"
            priority
          />
        </div>
      )}

      {/* Contenu principal */}
      <div className="prose-lite">
        {/* Mode “html simple” */}
        {html && <div dangerouslySetInnerHTML={{ __html: html }} />}

        {/* Mode “blocks” */}
        {blocks.map((b, i) => {
          if (b.type === "text") {
            return <div key={i} dangerouslySetInnerHTML={{ __html: b.html }} />;
          }
          if (b.type === "image") {
            return (
              <figure key={i} className="my-8">
                <img src={b.src} alt={b.alt || ""} className="w-full rounded-2xl object-cover" />
                {b.caption && (
                  <figcaption className="mt-2 text-center text-xs text-ink/60">
                    {b.caption}
                  </figcaption>
                )}
              </figure>
            );
          }
          if (b.type === "imagePair") {
            return (
              <div key={i} className="my-8 grid gap-4 sm:grid-cols-2">
                {[b.left, b.right].map((it, idx) => (
                  <figure key={idx} className="flex flex-col">
                    <img src={it.src} alt={it.alt || ""} className="w-full rounded-2xl object-cover" />
                    {it.caption && (
                      <figcaption className="mt-2 text-center text-xs text-ink/60">
                        {it.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            );
          }
          if (b.type === "gallery") {
            return (
              <div key={i} className="my-8 grid gap-3 grid-cols-2 sm:grid-cols-3">
                {b.items.map((it, idx) => (
                  <figure key={idx}>
                    <img src={it.src} alt={it.alt || ""} className="w-full h-full rounded-2xl object-cover" />
                    {it.caption && (
                      <figcaption className="mt-1 text-center text-[11px] text-ink/60">
                        {it.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            );
          }
          if (b.type === "pullquote") {
            return (
              <figure key={i} className="my-10 border-l-4 border-rose-mid/40 pl-4">
                <blockquote className="text-xl font-semibold text-ink/90">
                  « {b.text} »
                </blockquote>
                {b.source && (
                  <figcaption className="mt-1 text-xs uppercase tracking-wide text-ink/60">
                    — {b.source}
                  </figcaption>
                )}
              </figure>
            );
          }
          return null;
        })}
      </div>
    </article>
  );
}

// ---- utils locaux ----
function formatDate(iso?: string) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}
