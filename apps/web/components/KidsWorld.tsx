"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { Star } from "./Icons";

const COLORS = [
  { id: "red", hex: "#FF5A5F" },
  { id: "green", hex: "#1FB97A" },
  { id: "blue", hex: "#2F6BFF" },
  { id: "yellow", hex: "#FFC21A" },
] as const;

const TOPICS = [
  { label: "Aa", color: "#2F6BFF" },
  { label: "123", color: "#FF8A2B" },
  { label: "▲●■", color: "#7B3FF2" },
  { label: "?!", color: "#1FB97A" },
];

/** Bolalar bo‘limidan kichik namuna: rangni topish o‘yini. */
export function KidsWorld() {
  const { t } = useLang();
  const [stars, setStars] = useState(0);
  const [feedback, setFeedback] = useState<"ok" | "no" | null>(null);
  const [shake, setShake] = useState<string | null>(null);

  const pick = (id: string) => {
    if (id === "green") {
      setStars((s) => s + 1);
      setFeedback("ok");
    } else {
      setFeedback("no");
      setShake(id);
      setTimeout(() => setShake(null), 450);
    }
  };

  return (
    <section id="bolalar" className="kids">
      <div className="container kids__box">
        <div className="kids__text">
          <p className="eyebrow eyebrow--dark">{t.kids.eyebrow}</p>
          <h2 className="section-title">{t.kids.title}</h2>
          <p className="kids__lead">{t.kids.text}</p>
          <div className="kids__topics" aria-hidden="true">
            {TOPICS.map((x) => (
              <span key={x.label} className="kids__topic" style={{ color: x.color }}>{x.label}</span>
            ))}
          </div>
        </div>

        <div className="game">
          <div className="game__head">
            <p className="game__title">{t.kids.tryTitle}</p>
            <span className="game__stars" aria-label={`${t.kids.stars}: ${stars}`}>
              <Star width={22} height={22} />
              {stars}
            </span>
          </div>
          <div className="game__grid">
            {COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`game__opt ${shake === c.id ? "game__opt--shake" : ""}`}
                onClick={() => pick(c.id)}
              >
                <span className="game__swatch" style={{ background: c.hex }} />
                {t.kids.colors[c.id]}
              </button>
            ))}
          </div>
          <p className={`game__msg ${feedback === "ok" ? "game__msg--ok" : ""}`} aria-live="polite">
            {feedback === "ok" ? t.kids.correct : feedback === "no" ? t.kids.wrong : " "}
          </p>
        </div>
      </div>
    </section>
  );
}
