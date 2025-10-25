import { NextResponse } from "next/server";

// 🚧 MOCK : remplace ces nombres par de vrais fetchs (voir note plus bas)
export async function GET() {
  // Exemple : tu peux stocker des valeurs dans des variables d'env (.env.local)
  // et les renvoyer ici le temps d'obtenir une vraie API d'analytics.
  const payload = {
    instagram: 1820,
    tiktok: 980,
    youtube: 120,
    updatedAt: new Date().toISOString(),
  };

  // Petit cache (1 minute) côté edge/browser
  return NextResponse.json(payload, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}

