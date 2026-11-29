"use client";

import Link from "next/link";
import { SECTIONS } from "@/lib/kid/sections";
import { useKid } from "../useKid";

const BADGES = [
  { at: 1, pic: "🌱", name: "Birinchi qadam" },
  { at: 5, pic: "🐣", name: "Qiziquvchan" },
  { at: 15, pic: "🦊", name: "Zukko" },
  { at: 30, pic: "🦁", name: "Bilimdon" },
  { at: 60, pic: "🚀", name: "Yulduzcha" },
  { at: 100, pic: "👑", name: "Chempion" },
];

export default function Rewards() {
  const { stars, totalStars, child } = useKid();
  const next = BADGES.find((b) => b.at > totalStars);

  return (
    <main className="kid-page">
      <div className="trophy">
        <span className="trophy__star" aria-hidden="true">★</span>
        <p className="trophy__num">{totalStars}</p>
        <p className="trophy__label">{child.firstName}, sening yulduzchalaring!</p>
        {next && (
          <>
            <span className="trophy__bar"><span style={{ width: `${Math.min(100, (totalStars / next.at) * 100)}%` }} /></span>
            <p className="kid-hint">Yana {next.at - totalStars} ta yulduzcha — “{next.name}” nishoni {next.pic}</p>
          </>
        )}
      </div>

      <h2 className="kid-h">Nishonlar</h2>
      <div className="badges">
        {BADGES.map((b) => {
          const got = totalStars >= b.at;
          return (
            <div key={b.at} className={`badge ${got ? "badge--got" : ""}`}>
              <span className="badge__pic" aria-hidden="true">{got ? b.pic : "🔒"}</span>
              <b>{b.name}</b>
              <small>{b.at} ★</small>
            </div>
          );
        })}
      </div>

      <h2 className="kid-h">Bo‘limlar bo‘yicha</h2>
      <div className="kid-map kid-map--small">
        {SECTIONS.map((s) => (
          <Link key={s.id} href={s.href} className="kid-tile kid-tile--small" style={{ background: s.bg, ["--k" as string]: s.color } as React.CSSProperties}>
            <span className="kid-tile__pic" aria-hidden="true">{s.pic}</span>
            <span className="kid-tile__title">{s.title}</span>
            <span className="kid-tile__stars">★ {stars[s.id] ?? 0}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
