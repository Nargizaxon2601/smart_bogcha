"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "../Icons";
import { Icon, type IconName } from "./icons";
import { initials } from "@/lib/demo/format";
import { clearSession, getSession } from "@/lib/api";

export type NavItem = { href: string; label: string; icon: IconName; badge?: number };

type Props = {
  tone: "blue" | "green" | "pink" | "yellow";
  roleLabel: string;
  userName: string;
  art: string;
  nav: NavItem[];
  /** Namuna rejimida foydalanuvchini almashtirish uchun (ixtiyoriy). */
  switcher?: ReactNode;
  children: ReactNode;
};

/** Barcha rollar uchun umumiy kabinet qobig‘i: chap menyu + yuqori panel. */
export function Shell({ tone, roleLabel, userName, art, nav, switcher, children }: Props) {
  // Joylashda manzillar "/" bilan tugashi mumkin — bir xil ko‘rinishga keltiramiz
  const pathname = (usePathname() || "/").replace(/(.)\/$/, "$1");
  const [open, setOpen] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  useEffect(() => setIsDemo(!!getSession()?.demo), []);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href.split("/").length <= 2 ? pathname === href : pathname.startsWith(href));
  const current = nav.find((n) => isActive(n.href));

  return (
    <div className={`cab cab--${tone}`}>
      <aside className={`cab-side ${open ? "cab-side--open" : ""}`} aria-label="Kabinet menyusi">
        <div className="cab-side__top">
          <Link href="/" className="cab-brand">
            <LogoMark width={40} height={40} />
            <span>Smart Bog‘cha</span>
          </Link>
          <button type="button" className="cab-iconbtn cab-only-mobile" onClick={() => setOpen(false)} aria-label="Menyuni yopish">
            <Icon name="close" />
          </button>
        </div>
        <span className="cab-role">{roleLabel}</span>
        <nav className="cab-nav">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={`cab-nav__link ${isActive(n.href) ? "cab-nav__link--on" : ""}`} aria-current={isActive(n.href) ? "page" : undefined}>
              <Icon name={n.icon} />
              <span>{n.label}</span>
              {n.badge ? <span className="cab-nav__badge">{n.badge}</span> : null}
            </Link>
          ))}
        </nav>
        <div className="cab-side__art">
          <Image src={art} alt="" width={360} height={126} />
        </div>
        <Link href="/kirish" className="cab-nav__link cab-nav__exit" onClick={() => clearSession()}>
          <Icon name="logout" />
          <span>Chiqish</span>
        </Link>
      </aside>
      {open && <div className="cab-overlay" onClick={() => setOpen(false)} aria-hidden="true" />}

      <div className="cab-main">
        <header className="cab-top">
          <button type="button" className="cab-iconbtn cab-only-mobile" onClick={() => setOpen(true)} aria-label="Menyuni ochish">
            <Icon name="burger" />
          </button>
          <h1 className="cab-top__title">{current?.label ?? roleLabel}</h1>
          <label className="cab-search">
            <Icon name="search" size={18} />
            <input type="search" placeholder="Qidirish…" aria-label="Qidirish" />
          </label>
          <button type="button" className="cab-iconbtn" aria-label="Bildirishnomalar">
            <Icon name="bell" />
            <span className="cab-dot" aria-hidden="true" />
          </button>
          <div className="cab-user">
            <span className="cab-avatar">{initials(userName)}</span>
            <span className="cab-user__text">
              <b>{userName}</b>
              <small>{roleLabel}</small>
            </span>
          </div>
        </header>
        {(isDemo || switcher) && (
          <div className="cab-demo-note">
            {isDemo && <span>Namuna rejimi: server ishlatilmayapti, o‘zgarishlar faqat shu brauzerda saqlanadi.</span>}
            {switcher}
          </div>
        )}
        <main className="cab-content">{children}</main>
      </div>
    </div>
  );
}
