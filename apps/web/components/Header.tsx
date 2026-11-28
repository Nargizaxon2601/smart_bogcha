"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLang, type Lang } from "@/lib/i18n";
import { Burger, Close, Home, LogoMark } from "./Icons";

const LANGS: { id: Lang; label: string }[] = [
  { id: "uz", label: "UZ" },
  { id: "ru", label: "RU" },
  { id: "en", label: "EN" },
];

export function Header({ onLogin }: { onLogin: () => void }) {
  const { t, lang, setLang } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!langOpen) return;
    const onDown = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [langOpen]);

  const links = [
    { href: "#top", label: t.nav.home, active: true },
    { href: "#imkoniyatlar", label: t.nav.features },
    { href: "#rollar", label: t.nav.roles },
    { href: "#aloqa", label: t.nav.plans },
    { href: "#afzalliklar", label: t.nav.about },
  ];

  return (
    <header className={`header ${scrolled ? "header--scrolled" : ""}`}>
      <div className="container header__row">
        <Link href="/" className="brand" aria-label="Smart Bog‘cha">
          <LogoMark width={52} height={52} />
          <span className="brand__text">
            <span className="brand__name">Smart Bog‘cha</span>
            <span className="brand__tag">{t.brandTagline}</span>
          </span>
        </Link>

        <nav className={`nav ${menuOpen ? "nav--open" : ""}`} aria-label={t.menu}>
          {links.map((l) => (
            <a key={l.label} href={l.href} className={`nav__link ${l.active ? "nav__link--active" : ""}`} onClick={() => setMenuOpen(false)}>
              {l.active && <Home width={18} height={18} />}
              {l.label}
            </a>
          ))}
          <div className="nav__mobile-actions">
            <button type="button" className="btn btn--ghost" onClick={() => { setMenuOpen(false); onLogin(); }}>{t.login}</button>
            <Link href="/kirish?rejim=royxat" className="btn btn--primary">{t.register}</Link>
          </div>
        </nav>

        <div className="header__actions">
          <div className="lang" ref={langRef}>
            <button type="button" className="lang__btn" aria-haspopup="listbox" aria-expanded={langOpen} onClick={() => setLangOpen((v) => !v)}>
              {lang.toUpperCase()}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            {langOpen && (
              <ul className="lang__list" role="listbox" aria-label="Til">
                {LANGS.map((l) => (
                  <li key={l.id}>
                    <button type="button" role="option" aria-selected={l.id === lang} className={`lang__opt ${l.id === lang ? "lang__opt--on" : ""}`} onClick={() => { setLang(l.id); setLangOpen(false); }}>
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" className="btn btn--ghost hide-sm" onClick={onLogin}>{t.login}</button>
          <Link href="/kirish?rejim=royxat" className="btn btn--primary hide-sm">{t.register}</Link>
          <button type="button" className="icon-btn show-sm" aria-label={menuOpen ? t.close : t.menu} aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
            {menuOpen ? <Close width={26} height={26} /> : <Burger width={26} height={26} />}
          </button>
        </div>
      </div>
    </header>
  );
}
