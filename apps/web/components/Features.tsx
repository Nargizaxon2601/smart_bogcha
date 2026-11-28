"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { FeatureIcons } from "./Icons";
import { Reveal } from "./Reveal";

const KEYS = ["davomat", "hisobot", "menyu", "rivojlanish", "media", "tolov", "xabar", "statistika"] as const;
type Key = (typeof KEYS)[number];

export function Features() {
  const { t } = useLang();
  const [active, setActive] = useState<Key>("davomat");
  const ActiveIcon = FeatureIcons[active];

  return (
    <section id="imkoniyatlar" className="features">
      <div className="container">
        <h2 className="section-title section-title--lined">{t.features.title}</h2>

        <div className="features__row" role="tablist" aria-label={t.features.title}>
          {KEYS.map((k, i) => {
            const Icon = FeatureIcons[k];
            const on = k === active;
            return (
              <Reveal key={k} delay={i * 50}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="feature-panel"
                  className={`feature ${on ? "feature--on" : ""}`}
                  onClick={() => setActive(k)}
                >
                  <Icon width={44} height={44} />
                  <span>{t.features.items[k].title}</span>
                </button>
              </Reveal>
            );
          })}
        </div>

        <div id="feature-panel" role="tabpanel" className="feature-panel" key={active}>
          <ActiveIcon width={56} height={56} />
          <div>
            <p className="feature-panel__title">{t.features.items[active].title}</p>
            <p className="feature-panel__text">{t.features.items[active].text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
