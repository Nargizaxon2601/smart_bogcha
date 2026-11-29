"use client";

import { speak } from "@/lib/kid/sound";

export type MascotMood = "happy" | "wow" | "think" | "wave";

/**
 * "Quyoshcha" — bolalar olamining yo‘lboshchi personaji (SVG, kutubxonasiz).
 * Bosilganda gapini ovoz chiqarib aytadi.
 */
export function Mascot({ say, mood = "happy", size = 140, side = "left" }: { say?: string; mood?: MascotMood; size?: number; side?: "left" | "right" }) {
  const mouth =
    mood === "wow" ? <ellipse cx="60" cy="74" rx="7" ry="9" fill="#7A2E0E" /> :
    mood === "think" ? <path d="M50 74h18" stroke="#7A2E0E" strokeWidth="4" strokeLinecap="round" /> :
    <path d="M46 70c6 10 22 10 28 0" fill="#7A2E0E" stroke="#7A2E0E" strokeWidth="3" strokeLinejoin="round" />;

  return (
    <div className={`mascot mascot--${side}`}>
      <button type="button" className="mascot__btn" onClick={() => say && speak(say)} aria-label={say ? `Quyoshcha: ${say}` : "Quyoshcha"}>
        <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className={`mascot__svg mascot__svg--${mood}`}>
          <g className="mascot__rays">
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={i} d="M60 4l6 14H54z" fill="#FFB020" transform={`rotate(${i * 30} 60 60)`} />
            ))}
          </g>
          <circle cx="60" cy="60" r="38" fill="#FFD43B" stroke="#F59F00" strokeWidth="3" />
          <circle cx="44" cy="66" r="6" fill="#FF8FA3" opacity=".7" />
          <circle cx="76" cy="66" r="6" fill="#FF8FA3" opacity=".7" />
          {mood === "think" ? (
            <>
              <path d="M42 52q5-5 10 0" stroke="#3B2A0A" strokeWidth="4" fill="none" strokeLinecap="round" />
              <circle cx="73" cy="53" r="5" fill="#3B2A0A" />
            </>
          ) : (
            <>
              <circle cx="47" cy="53" r="5.5" fill="#3B2A0A" />
              <circle cx="73" cy="53" r="5.5" fill="#3B2A0A" />
              <circle cx="49" cy="51" r="1.8" fill="#fff" />
              <circle cx="75" cy="51" r="1.8" fill="#fff" />
            </>
          )}
          {mouth}
          {mood === "wave" && <path className="mascot__hand" d="M98 70c8-4 12-12 10-18" stroke="#F59F00" strokeWidth="7" fill="none" strokeLinecap="round" />}
        </svg>
      </button>
      {say && (
        <p className="mascot__bubble" key={say}>
          {say}
        </p>
      )}
    </div>
  );
}
