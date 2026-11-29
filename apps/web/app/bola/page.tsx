"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { SECTIONS } from "@/lib/kid/sections";
import { click, speak } from "@/lib/kid/sound";
import { Mascot } from "@/components/kid/Mascot";
import { addDays, todayIso, WEEKDAYS_SHORT, parseIso } from "@/lib/demo/format";
import { useKid, DAILY_GOAL } from "./useKid";

export default function KidHome() {
  const { stars, child, todayStars, streak, daily } = useKid();

  // Bugun kam o‘ynalgan bo‘limni tavsiya qilamiz
  const suggestion = useMemo(() => [...SECTIONS].sort((a, b) => (stars[a.id] ?? 0) - (stars[b.id] ?? 0))[0], [stars]);

  const hour = new Date().getHours();
  const hello = hour < 12 ? "Xayrli tong" : hour < 18 ? "Salom" : "Xayrli kech";
  const goalDone = todayStars >= DAILY_GOAL;
  const say = goalDone
    ? `Barakalla, ${child.firstName}! Bugungi maqsadga yetding!`
    : `${hello}, ${child.firstName}! Bugun ${suggestion.title.toLowerCase()} bo‘limini o‘ynaymizmi?`;

  useEffect(() => {
    const t = setTimeout(() => speak(say), 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const week = Array.from({ length: 7 }, (_, i) => addDays(todayIso(), i - 6));

  return (
    <>
      <section className="kid-hello">
        <Mascot say={say} mood={goalDone ? "wow" : "wave"} />
        <div className="kid-goal">
          <p className="kid-goal__title">Bugungi maqsad</p>
          <div className="kid-goal__stars" aria-label={`${Math.min(todayStars, DAILY_GOAL)} / ${DAILY_GOAL} yulduzcha`}>
            {Array.from({ length: DAILY_GOAL }).map((_, i) => (
              <span key={i} className={i < todayStars ? "on" : ""}>★</span>
            ))}
          </div>
          <div className="kid-week" aria-label={`Ketma-ket ${streak} kun`}>
            {week.map((d) => (
              <span key={d} className={`kid-week__day ${daily[d] ? "kid-week__day--on" : ""} ${d === todayIso() ? "kid-week__day--today" : ""}`}>
                <i>{daily[d] ? "🔥" : ""}</i>
                <small>{WEEKDAYS_SHORT[parseIso(d).getDay()]}</small>
              </span>
            ))}
          </div>
          {streak > 1 && <p className="kid-goal__streak">🔥 {streak} kun ketma-ket!</p>}
          <Link href={suggestion.href} className="kid-btn kid-btn--play kid-btn--wide" style={{ ["--k" as string]: suggestion.color } as React.CSSProperties} onClick={() => click()}>
            ▶ {suggestion.title}
          </Link>
        </div>
      </section>

      <main className="kid-map">
        {SECTIONS.map((s, i) => (
          <Link
            key={s.id}
            href={s.href}
            className="kid-tile"
            style={{ background: s.bg, ["--k" as string]: s.color, animationDelay: `${i * 50}ms` } as React.CSSProperties}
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
    </>
  );
}
