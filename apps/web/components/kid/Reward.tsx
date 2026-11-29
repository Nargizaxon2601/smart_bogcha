"use client";

import { useCallback, useEffect, useState } from "react";
import { success, oops, speak } from "@/lib/kid/sound";

const PRAISE = ["Barakalla!", "Zo‘r!", "Ofarin!", "Juda yaxshi!", "Qoyil!"];
const TRY = ["Yana urinib ko‘r!", "Deyarli to‘g‘ri!", "O‘ylab ko‘r-chi?"];

/** "To‘g‘ri" va "xato" uchun animatsiya, ovoz va yulduzcha. */
export function useReward(onStar: () => void) {
  const [burst, setBurst] = useState<{ id: number; text: string; ok: boolean } | null>(null);

  useEffect(() => {
    if (!burst) return;
    const t = setTimeout(() => setBurst(null), burst.ok ? 1400 : 900);
    return () => clearTimeout(t);
  }, [burst]);

  const good = useCallback(() => {
    const text = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    success();
    speak(text, 1);
    onStar();
    setBurst({ id: Date.now(), text, ok: true });
  }, [onStar]);

  const bad = useCallback(() => {
    const text = TRY[Math.floor(Math.random() * TRY.length)];
    oops();
    setBurst({ id: Date.now(), text, ok: false });
  }, []);

  const view = burst ? (
    <div key={burst.id} className={`burst ${burst.ok ? "burst--ok" : "burst--no"}`} role="status" aria-live="assertive">
      {burst.ok && (
        <span className="burst__stars" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <i key={i} style={{ transform: `rotate(${i * 45}deg) translateY(-90px)` }}>★</i>
          ))}
        </span>
      )}
      <span className="burst__text">{burst.ok ? `★ ${burst.text}` : burst.text}</span>
    </div>
  ) : null;

  return { good, bad, view };
}
