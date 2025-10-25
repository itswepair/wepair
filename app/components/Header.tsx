'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(href);
}

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkBase =
  'px-3 py-2 text-xs md:text-sm font-medium uppercase tracking-wide transition-all duration-200 no-underline hover:no-underline';
  
  const link = (href: string, label: string) => {
    const active = isActive(pathname, href);
    return (
      <Link
        key={href}
        href={href}
        className={[
          linkBase,
          active
            ? 'text-rose-dark scale-110' // ✅ texte plus grand et coloré pour la page active
            : 'text-ink hover:scale-105 hover:text-rose-dark', // ✅ couleur ink par défaut, plus grand au survol
        ].join(' ')}
        style={{ textDecoration: 'none' }} // ✅ supprime tout soulignement
      >
        {label}
      </Link>
    );
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-[var(--color-shell)]/95 backdrop-blur-sm transition-all ${
        scrolled ? 'py-2' : 'py-6'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4">
        {/* Logo */}
        <div
          className={`flex-1 flex ${
            scrolled ? 'justify-start' : 'justify-center'
          } items-center transition-all`}
        >
          <Link
            href="/"
            className={`flex items-center gap-2 transition-transform ${
              scrolled ? 'scale-90' : 'scale-100'
            }`}
          >
            <div className="h-7 w-7 rounded-xl bg-rose-dark/80" />
            <span className="text-xl font-bold tracking-tight text-rose-dark">
              wepair
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-2">
          {link('/', 'Accueil')}
          {link('/wecare', 'WeCare')}
          {link('/welearn', 'WeLearn')}
          {link('/weguide', 'WeGuide')}
          {link('/wetravel', 'WeTravel')}
          {link('/welive', 'WeLive')}
          {link('/wecook', 'WeCook')}
          {link('/weshare', 'WeShare')}
          {link('/weare', 'WeAre')}
        </nav>

        {/* WhatsApp (à droite) */}
        <div className="hidden md:flex flex-1 justify-end">
          <a
            href="https://chat.whatsapp.com/TON-LIEN"
            target="_blank"
            rel="noopener noreferrer"
            className={`rounded-full border border-rose-dark/30 px-3 py-1 text-xs font-medium text-rose-dark hover:bg-rose-light transition ${
              scrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            Join WhatsApp
          </a>
        </div>
      </div>
    </header>
  );
}
