"use client";

import { useState } from "react";
import { useReward } from "@/components/kid/Reward";
import { shuffle, speak, click } from "@/lib/kid/sound";
import { useKid } from "../useKid";

const WORDS = ["", "bir", "ikki", "uch", "to‘rt", "besh", "olti", "yetti", "sakkiz", "to‘qqiz", "o‘n"];
const THINGS = ["🍎", "🎈", "🐥", "⭐", "🚗", "🌸", "🐟", "🍪", "⚽", "🦋"];
const COLORS = ["#FF5A5F", "#FF8A2B", "#FFC21A", "#1FB97A", "#00A3BF", "#2F6BFF", "#7B3FF2", "#E0469C", "#14915F", "#C47D00"];

function makeRound() {
  const n = 1 + Math.floor(Math.random() * 10);
  const thing = THINGS[Math.floor(Math.random() * THINGS.length)];
  const opts = new Set([n]);
  while (opts.size < 3) opts.add(1 + Math.floor(Math.random() * 10));
  return { n, thing, opts: shuffle([...opts]) };
}

function addRound() {
  const a = 1 + Math.floor(Math.random() * 5);
  const b = 1 + Math.floor(Math.random() * 5);
  const sum = a + b;
  const thing = THINGS[Math.floor(Math.random() * THINGS.length)];
  const opts = new Set([sum]);
  while (opts.size < 3) {
    const x = sum + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 2));
    if (x >= 1 && x <= 10) opts.add(x);
  }
  return { a, b, sum, thing, opts: shuffle([...opts]) };
}

export default function Numbers() {
  const { star } = useKid("raqamlar");
  const { good, bad, view } = useReward(star);
  const [mode, setMode] = useState<"learn" | "play" | "add">("learn");
  const [ar, setAr] = useState(addRound);
  const [num, setNum] = useState(1);
  const [counted, setCounted] = useState(0);
  const [round, setRound] = useState(makeRound);
  const [wrong, setWrong] = useState<number[]>([]);

  const showNum = (n: number) => {
    click();
    setNum(n);
    setCounted(0);
    speak(WORDS[n]);
  };

  const countOne = (i: number) => {
    if (i !== counted) return;
    const next = counted + 1;
    setCounted(next);
    speak(WORDS[next], 1);
  };

  const pick = (n: number) => {
    if (n === round.n) {
      good();
      setTimeout(() => { setRound(makeRound()); setWrong([]); }, 1200);
    } else {
      bad();
      setWrong((w) => [...w, n]);
    }
  };

  return (
    <main className="kid-page">
      <div className="kid-modes" role="tablist" aria-label="Rejim">
        <button type="button" role="tab" aria-selected={mode === "learn"} className={`kid-mode ${mode === "learn" ? "kid-mode--on" : ""}`} onClick={() => setMode("learn")}>📖 O‘rganamiz</button>
        <button type="button" role="tab" aria-selected={mode === "play"} className={`kid-mode ${mode === "play" ? "kid-mode--on" : ""}`} onClick={() => { setMode("play"); setWrong([]); speak("Nechta? Sanab ko‘r!"); }}>🎮 Sanaymiz</button>
        <button type="button" role="tab" aria-selected={mode === "add"} className={`kid-mode ${mode === "add" ? "kid-mode--on" : ""}`} onClick={() => { setMode("add"); setWrong([]); speak(`${WORDS[ar.a]} qo‘shuv ${WORDS[ar.b]} nechchi bo‘ladi?`); }}>➕ Qo‘shamiz</button>
      </div>

      {mode === "add" ? (
        <div className="kid-game">
          <p className="kid-q">Hammasi bo‘lib nechta?</p>
          <div className="kid-card kid-card--q add-card">
            <div className="add-row">
              <span className="add-group">{Array.from({ length: ar.a }).map((_, i) => <span key={i} className="count-item">{ar.thing}</span>)}</span>
              <span className="add-sign">+</span>
              <span className="add-group">{Array.from({ length: ar.b }).map((_, i) => <span key={i} className="count-item">{ar.thing}</span>)}</span>
            </div>
            <p className="add-eq">{ar.a} + {ar.b} = ?</p>
          </div>
          <div className="kid-opts">
            {ar.opts.map((n) => (
              <button
                key={n}
                type="button"
                className={`kid-opt ${wrong.includes(n) ? "kid-opt--wrong" : ""}`}
                disabled={wrong.includes(n)}
                onClick={() => {
                  if (n === ar.sum) {
                    good();
                    setTimeout(() => {
                      const r = addRound();
                      setAr(r);
                      setWrong([]);
                      speak(`${WORDS[r.a]} qo‘shuv ${WORDS[r.b]}`);
                    }, 1300);
                  } else {
                    bad();
                    setWrong((w) => [...w, n]);
                  }
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      ) : mode === "learn" ? (
        <>
          <div className="nums">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" className={`nums__key ${n === num ? "nums__key--on" : ""}`} style={{ background: COLORS[n - 1] }} onClick={() => showNum(n)} aria-label={WORDS[n]}>
                {n}
              </button>
            ))}
          </div>
          <div className="kid-card" key={num}>
            <span className="kid-card__big" style={{ color: COLORS[num - 1] }}>{num}</span>
            <span className="kid-card__word">{WORDS[num]}</span>
            <p className="kid-hint">Har birini bosib sana 👆</p>
            <div className="count-row">
              {Array.from({ length: num }).map((_, i) => (
                <button key={i} type="button" className={`count-item ${i < counted ? "count-item--on" : ""}`} onClick={() => countOne(i)} aria-label={`${i + 1}`}>
                  {THINGS[(num - 1) % THINGS.length]}
                  {i < counted && <small>{i + 1}</small>}
                </button>
              ))}
            </div>
            {counted === num && <p className="kid-done">✔ {num} ta!</p>}
          </div>
        </>
      ) : (
        <div className="kid-game">
          <p className="kid-q">Nechta {round.thing}?</p>
          <div className="kid-card kid-card--q">
            <div className="count-row count-row--big" aria-label={`${round.n} ta rasm`}>
              {Array.from({ length: round.n }).map((_, i) => <span key={i} className="count-item">{round.thing}</span>)}
            </div>
          </div>
          <div className="kid-opts">
            {round.opts.map((n) => (
              <button key={n} type="button" className={`kid-opt ${wrong.includes(n) ? "kid-opt--wrong" : ""}`} disabled={wrong.includes(n)} onClick={() => pick(n)}>
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
      {view}
    </main>
  );
}
