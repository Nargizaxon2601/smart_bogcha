"use client";

import Link from "next/link";
import { SECTIONS } from "@/lib/kid/sections";
import { click, speak } from "@/lib/kid/sound";
import { useKid } from "./useKid";

export default function KidHome() {
  const { stars } = useKid();

  return (
    <main className="kid-map">
      {SECTIONS.map((s, i) => (
        <Link
          key={s.id}
          href={s.href}
          className="kid-tile"
          style={{ background: s.bg, ["--k" as string]: s.color, animationDelay: `${i * 60}ms` } as React.CSSProperties}
          onClick={() => click()}
          onMouseEnter={() => speak(s.title, 1)}
        >
          <span className="kid-tile__pic" aria-hidden="true">{s.pic}</span>
          <span className="kid-tile__title">{s.title}</span>
          <span className="kid-tile__hint">{s.hint}</span>
          {stars[s.id] ? <span className="kid-tile__stars">★ {stars[s.id]}</span> : null}
        </Link>
      ))}
    </main>
  );
}
