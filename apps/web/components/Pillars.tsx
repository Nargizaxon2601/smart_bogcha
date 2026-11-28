"use client";

import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

const COLORS = ["#2F6BFF", "#FF8A2B", "#1FB97A"];

export function Pillars() {
  const { t } = useLang();
  return (
    <section id="afzalliklar" className="pillars">
      <div className="container">
        <p className="eyebrow">{t.pillars.eyebrow}</p>
        <h2 className="section-title">{t.pillars.title}</h2>
        <div className="pillars__grid">
          {t.pillars.items.map((p, i) => (
            <Reveal key={p.title} delay={i * 100}>
              <article className="pillar">
                <span className="pillar__num" style={{ color: COLORS[i] }}>0{i + 1}</span>
                <h3 className="pillar__title">{p.title}</h3>
                <p className="pillar__text">{p.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
