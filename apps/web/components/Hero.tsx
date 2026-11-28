"use client";

import Image from "next/image";
import { useLang } from "@/lib/i18n";
import { Check, Leaf, Play } from "./Icons";

export function Hero({ onStart, onVideo }: { onStart: () => void; onVideo: () => void }) {
  const { t } = useLang();

  return (
    <section id="top" className="hero">
      <div className="hero__clouds" aria-hidden="true">
        <span className="cloud cloud--1" />
        <span className="cloud cloud--2" />
        <span className="cloud cloud--3" />
      </div>

      <div className="container hero__row">
        <div className="hero__text">
          <span className="pill">
            <Leaf width={22} height={22} />
            {t.hero.badge}
          </span>
          <h1 className="hero__title">Smart Bog‘cha</h1>
          <p className="hero__lead">{t.hero.lead}</p>
          <ul className="hero__points">
            {t.hero.points.map((p) => (
              <li key={p}>
                <Check width={24} height={24} />
                {p}
              </li>
            ))}
          </ul>
          <div className="hero__buttons">
            <button type="button" className="btn btn--primary btn--lg" onClick={onStart}>
              <Play width={20} height={20} />
              {t.hero.start}
            </button>
            <button type="button" className="btn btn--white btn--lg" onClick={onVideo}>
              <Play width={20} height={20} className="text-violet" />
              {t.hero.video}
            </button>
          </div>
        </div>

        <div className="hero__art">
          <Image
            src="/images/hero.png"
            alt="Tarbiyachi va bolalar Smart Bog‘cha binosi oldida"
            width={1014}
            height={452}
            priority
            className="hero__img"
          />
        </div>
      </div>

      <svg className="hero__wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 40 C 240 90 480 0 720 30 S 1200 80 1440 30 V80 H0z" fill="#F3F7FF" />
      </svg>
    </section>
  );
}
