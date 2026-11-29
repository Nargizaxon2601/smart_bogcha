"use client";

import { Fragment, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { sectionById } from "@/lib/kid/sections";
import { stopSpeaking } from "@/lib/kid/sound";
import { useKid } from "./useKid";

export function KidShell({ children }: { children: ReactNode }) {
  const pathname = (usePathname() || "/").replace(/(.)\/$/, "$1");
  const { state, child, totalStars, setChildId, session, logout } = useKid();
  const isKid = !session.demo && session.user.role === "KID";
  const sec = sectionById(pathname.split("/")[2] ?? "");
  const isHome = pathname === "/bola";

  useEffect(() => stopSpeaking, [pathname]);

  return (
    <div className="kid" style={sec ? { ["--k" as string]: sec.color, ["--kbg" as string]: sec.bg } as React.CSSProperties : undefined}>
      <header className="kid-top">
        {isHome ? (
          isKid ? (
            <button type="button" className="kid-btn kid-btn--ghost" onClick={logout} aria-label="Chiqish">🚪</button>
          ) : (
            <Link href="/otaona" className="kid-btn kid-btn--ghost" aria-label="Ota-ona kabinetiga">⌂</Link>
          )
        ) : (
          <Link href="/bola" className="kid-btn" aria-label="Orqaga — barcha o‘yinlar">‹</Link>
        )}
        <p className="kid-top__title">{sec ? <><span aria-hidden="true">{sec.pic}</span> {sec.title}</> : `Salom, ${child.firstName}!`}</p>
        <Link href="/bola/mukofotlar" className="kid-stars" aria-label={`Yulduzchalar: ${totalStars}`}>
          <span aria-hidden="true">★</span> {totalStars}
        </Link>
      </header>

      <Fragment key={child.id}>{children}</Fragment>

      {isHome && !isKid && state.children.length > 1 && (
        <footer className="kid-demo">
          <label>
            Namuna: bola{" "}
            <select value={child.id} onChange={(e) => setChildId(e.target.value)}>
              {state.groups.map((g) => (
                <optgroup key={g.id} label={g.name}>
                  {state.children.filter((c) => c.groupId === g.id).map((c) => (
                    <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <span>Ovoz uchun qurilma ovozini yoqing. Ota-ona yonida o‘ynash tavsiya etiladi.</span>
        </footer>
      )}
    </div>
  );
}
