"use client";

import { useRef, useState } from "react";
import { useReward } from "@/components/kid/Reward";
import { tone, speak } from "@/lib/kid/sound";
import { useKid } from "../useKid";

const NOTES = [
  { name: "Do", f: 523.25, color: "#F03E3E" },
  { name: "Re", f: 587.33, color: "#FD7E14" },
  { name: "Mi", f: 659.25, color: "#FFD43B" },
  { name: "Fa", f: 698.46, color: "#2FB344" },
  { name: "Sol", f: 783.99, color: "#15AABF" },
  { name: "Lya", f: 880.0, color: "#1C7ED6" },
  { name: "Si", f: 987.77, color: "#7048E8" },
  { name: "Do", f: 1046.5, color: "#E64980" },
];

/* Smart Bog‘cha uchun tuzilgan oddiy kuylar (nota raqamlari) */
const TUNES: { name: string; pic: string; seq: number[] }[] = [
  { name: "Zinapoya", pic: "🪜", seq: [0, 1, 2, 3, 4, 5, 6, 7, 7, 6, 5, 4, 3, 2, 1, 0] },
  { name: "Quvnoq qadam", pic: "🐥", seq: [0, 2, 4, 4, 5, 4, 2, 0, 1, 3, 2, 1, 0] },
  { name: "Allacha", pic: "🌙", seq: [4, 2, 4, 2, 3, 2, 1, 0, 2, 4, 2, 0] },
  { name: "Qo‘ng‘iroqcha", pic: "🔔", seq: [7, 4, 7, 4, 5, 6, 7, 4, 2, 0] },
];

export default function Music() {
  const { star } = useKid("musiqa");
  const { good, bad, view } = useReward(star);
  const [lit, setLit] = useState<number | null>(null);
  const [mode, setMode] = useState<"free" | "repeat">("free");
  const [target, setTarget] = useState<number[]>([]);
  const [input, setInput] = useState<number[]>([]);
  const playing = useRef(false);

  const hit = (i: number, record = true) => {
    tone(NOTES[i].f, 0.5, "triangle", 0, 0.3);
    setLit(i);
    setTimeout(() => setLit((x) => (x === i ? null : x)), 220);
    if (!record || mode !== "repeat" || !target.length || playing.current) return;
    const next = [...input, i];
    if (target[next.length - 1] !== i) {
      bad();
      setInput([]);
      return;
    }
    setInput(next);
    if (next.length === target.length) {
      good();
      setTimeout(() => newTarget(Math.min(target.length + 1, 6)), 1400);
    }
  };

  const play = (seq: number[], gap = 0.32) => {
    playing.current = true;
    seq.forEach((n, k) => setTimeout(() => hit(n, false), k * gap * 1000));
    setTimeout(() => { playing.current = false; }, seq.length * gap * 1000);
  };

  const newTarget = (len = 3) => {
    const t = Array.from({ length: len }, () => Math.floor(Math.random() * 8));
    setTarget(t);
    setInput([]);
    setTimeout(() => play(t, 0.55), 300);
  };

  return (
    <main className="kid-page">
      <div className="kid-modes" role="tablist" aria-label="Rejim">
        <button type="button" role="tab" aria-selected={mode === "free"} className={`kid-mode ${mode === "free" ? "kid-mode--on" : ""}`} onClick={() => { setMode("free"); setTarget([]); }}>🎹 Erkin chalish</button>
        <button type="button" role="tab" aria-selected={mode === "repeat"} className={`kid-mode ${mode === "repeat" ? "kid-mode--on" : ""}`} onClick={() => { setMode("repeat"); speak("Tingla va takrorla"); newTarget(3); }}>👂 Tingla va takrorla</button>
      </div>

      <div className="xylo" role="group" aria-label="Ksilofon">
        {NOTES.map((n, i) => (
          <button
            key={i}
            type="button"
            className={`xylo__bar ${lit === i ? "xylo__bar--on" : ""}`}
            style={{ background: n.color, height: `${100 - i * 6}%` }}
            onPointerDown={(e) => { e.preventDefault(); hit(i); }}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit(i); } }}
            aria-label={n.name}
          >
            <span>{n.name}</span>
          </button>
        ))}
      </div>

      {mode === "free" ? (
        <div className="tunes">
          <p className="kid-q">Kuyni bosib tingla, keyin o‘zing chal:</p>
          {TUNES.map((t) => (
            <button key={t.name} type="button" className="kid-btn kid-btn--wide" onClick={() => play(t.seq)}>
              <span aria-hidden="true">{t.pic}</span> {t.name}
            </button>
          ))}
        </div>
      ) : (
        <div className="tunes">
          <p className="kid-q">
            {target.length} ta notani takrorla: {target.map((_, k) => <span key={k} className={`note-dot ${k < input.length ? "note-dot--on" : ""}`} />)}
          </p>
          <button type="button" className="kid-btn kid-btn--wide" onClick={() => { setInput([]); play(target, 0.55); }}>🔁 Yana eshitish</button>
        </div>
      )}
      {view}
    </main>
  );
}
