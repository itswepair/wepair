'use client';

import Link from 'next/link';
import React from 'react';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[var(--color-shell)]">
      {/* Top */}
      <div className="max-w-7xl mx-auto px-4 py-12 grid gap-10 md:grid-cols-4">
        {/* Col. 1 — Marque + Réseaux + Newsletter */}
        <div>
          <h4 className="text-lg font-semibold text-rose-dark">wepair</h4>
          <p className="mt-2 text-sm text-ink/60">
            Le magazine communautaire des au pairs : guides, voyages, vie au
            quotidien et bons plans aux USA.
          </p>

          {/* Réseaux sociaux */}
          <div className="mt-4 flex items-center gap-3">
            <a
              aria-label="Instagram"
              href="https://instagram.com/itswepair"
              target="_blank"
              className="p-2 rounded-full border border-rose-dark/60 text-rose-dark hover:bg-rose-light transition"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Z" stroke="currentColor"/>
                <path d="M16.5 7.5h.01" stroke="currentColor"/>
                <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" stroke="currentColor"/>
              </svg>
            </a>
            <a
              aria-label="TikTok"
              href="https://tiktok.com/itswepair"
              target="_blank"
              className="p-2 rounded-full border border-rose-dark/60 text-rose-dark hover:bg-rose-light transition"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M14 3v5a6 6 0 0 0 6 6" stroke="currentColor"/>
                <path d="M14 10.5V16a5 5 0 1 1-5-5c.7 0 1.36.14 2 .39" stroke="currentColor"/>
              </svg>
            </a>
            <a
              aria-label="YouTube"
              href="https://youtube.com"
              target="_blank"
              className="p-2 rounded-full border border-rose-dark/60 text-rose-dark hover:bg-rose-light transition"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M3 8.5A3.5 3.5 0 0 1 6.5 5h11A3.5 3.5 0 0 1 21 8.5v7A3.5 3.5 0 0 1 17.5 19h-11A3.5 3.5 0 0 1 3 15.5v-7Z" stroke="currentColor"/>
                <path d="M10 9l5 3-5 3V9Z" stroke="currentColor"/>
              </svg>
            </a>
            <a
              aria-label="Spotify"
              href="https://spotify.com"
              target="_blank"
              className="p-2 rounded-full border border-rose-dark/60 text-rose-dark hover:bg-rose-light transition"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="currentColor"/>
                <path d="M8 10s3.5-1 8 1M8 13s3.2-1 7 1M8 16s3-1 5.5.5" stroke="currentColor"/>
              </svg>
            </a>
          </div>

          {/* Newsletter */}
          <form onSubmit={(e) => e.preventDefault()} className="mt-6 flex items-center gap-2">
            <input
              type="email"
              placeholder="Ton email"
              className="w-full rounded-full border border-rose-dark/50 bg-beige px-4 py-2 text-sm text-ink placeholder:text-ink/60 focus:outline-none focus:ring-2 focus:ring-rose-mid/40"
              required
            />
            <button
              className="rounded-full bg-rose-dark px-4 py-2 text-sm font-medium text-white hover:opacity-90"
              type="submit"
            >
              S’inscrire
            </button>
          </form>
          <p className="mt-1 text-[11px] text-ink/60">
            En t’inscrivant, tu acceptes nos{' '}
            <Link href="/cgu" className="underline hover:text-rose-dark">
              CGU
            </Link>.
          </p>
        </div>

        {/* Col. 2 — Contenu */}
        <div>
          <h5 className="text-sm font-semibold uppercase tracking-wide text-rose-dark">
            Contenus
          </h5>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/" className="text-ink hover:text-ink">WePost (actus)</Link></li>
            <li><Link href="/#wecare" className="text-ink hover:text-ink">WeCare (conseils)</Link></li>
            <li><Link href="/#welearn" className="text-ink hover:text-ink">WeLearn (apprentissage)</Link></li>
            <li><Link href="/#weguide" className="text-ink hover:text-rink">WeGuide (guides)</Link></li>
            <li><Link href="/#wetravel" className="text-ink hover:text-ink">WeTravel (voyages)</Link></li>
            <li><Link href="/#welive" className="text-ink hover:text-ink">WeLive (agenda)</Link></li>
            <li><Link href="/#wecook" className="text-ink hover:text-ink">WeCook (cuisine)</Link></li>
            <li><Link href="/#weshare" className="text-ink hover:text-ink">WeShare (communauté)</Link></li>
          </ul>
        </div>

        {/* Col. 3 — À propos */}
        <div>
          <h5 className="text-sm font-semibold uppercase tracking-wide text-rose-dark">
            À propos
          </h5>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/weare" className="text-ink hover:text-ink">À Propos</Link></li>
            <li><Link href="/contact" className="text-ink hover:text-ink">Contact</Link></li>
            <li><Link href="/partenariats" className="text-ink hover:text-ink">Partenariats</Link></li>
            <li><Link href="/equipe" className="text-ink hover:text-ink">L’équipe</Link></li>
            <li><Link href="/newsletter" className="text-ink hover:text-rink">Newsletter</Link></li>
          </ul>
        </div>

        {/* Col. 4 — Légal */}
        <div>
          <h5 className="text-sm font-semibold uppercase tracking-wide text-rose-dark">
            Légal
          </h5>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/mentions-legales" className="text-ink hover:text-ink">Mentions légales</Link></li>
            <li><Link href="/politique-de-confidentialite" className="text-ink hover:text-ink">Politique de confidentialité</Link></li>
            <li><Link href="/cgu" className="text-ink hover:text-ink">Conditions d’utilisation</Link></li>
            <li><Link href="/cookies" className="text-ink hover:text-ink">Gestion des cookies</Link></li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div>
        <div className="max-w-7xl mx-auto px-4 py-4 text-sm flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <p className="text-ink/60">
            © {year} WePair — made by Carolane &amp; Justine with love
          </p>
          <div className="flex items-center gap-4 text-ink/60">
            <Link href="/sitemap" className="hover:text-rose-dark">Plan du site</Link>
            <Link href="/accessibilite" className="hover:text-rose-dark">Accessibilité</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
