"use client";

import { useEffect, useState } from "react";
import { useReward } from "@/components/kid/Reward";
import { shuffle, speak, tone, click } from "@/lib/kid/sound";
import { useKid } from "../useKid";

/* ---------- "Ortiqchasini top" ---------- */
const SETS: { group: string[]; odd: string[]; why: string }[] = [
  { group: ["🍎", "🍐", "🍌", "🍇", "🍊"], odd: ["🚗", "🐶", "⚽"], why: "Qolganlari — mevalar" },
  { group: ["🐶", "🐱", "🐰", "🐮", "🐴"], odd: ["🍎", "🚲", "🌸"], why: "Qolganlari — hayvonlar" },
  { group: ["🚗", "🚌", "🚂", "✈️", "🚲"], odd: ["🐟", "🍞", "🌳"], why: "Qolganlari — transport" },
  { group: ["🥕", "🥔", "🧅", "🥒", "🍅"], odd: ["🐓", "📚", "🎈"], why: "Qolganlari — sabzavotlar" },
  { group: ["🌸", "🌻", "🌷", "🌹", "🌼"], odd: ["🐘", "🚂", "🍪"], why: "Qolganlari — gullar" },
  { group: ["👕", "👖", "🧢", "🧦", "👗"], odd: ["🍋", "🐦", "🚌"], why: "Qolganlari — kiyimlar" },
];

function oddRound() {
  const s = SETS[Math.floor(Math.random() * SETS.length)];
  const odd = s.odd[Math.floor(Math.random() * s.odd.length)];
  return { items: shuffle([...shuffle(s.group).slice(0, 3), odd]), odd, why: s.why };
}

/* ---------- "Keyingisi nima?" (naqsh) ---------- */
const PATTERN_ITEMS = ["🔴", "🔵", "🟡", "🟢", "⭐", "🍎", "🐟", "🌸", "🚗", "🎈"];
const SHAPES_OF = ["AB", "ABC", "AAB", "ABB", "AABB"];
function patternRound() {
  const shape = SHAPES_OF[Math.floor(Math.random() * SHAPES_OF.length)];
  const letters = [...new Set(shape.split(""))];
  const pick = shuffle(PATTERN_ITEMS).slice(0, letters.length);
  const map = Object.fromEntries(letters.map((l, i) => [l, pick[i]]));
  const len = shape.length * 2 + Math.floor(Math.random() * shape.length);
  const seq = Array.from({ length: len + 1 }, (_, i) => map[shape[i % shape.length]]);
  const answer = seq.pop()!;
  const extra = PATTERN_ITEMS.find((x) => !pick.includes(x))!;
  const opts = shuffle([...new Set([answer, ...pick, extra])]).slice(0, 3);
  if (!opts.includes(answer)) opts[0] = answer;
  return { seq, answer, opts: shuffle(opts) };
}

/* ---------- Xotira o‘yini ---------- */
const PAIRS = ["🦁", "🐸", "🐼", "🦊", "🐧", "🐢", "🦋", "🐳"];
type CardT = { id: number; pic: string; open: boolean; done: boolean };
const newDeck = (n: number): CardT[] => shuffle(PAIRS.slice(0, n).flatMap((p) => [p, p])).map((pic, id) => ({ id, pic, open: false, done: false }));

export default function Logic() {
  const { star } = useKid("mantiq");
  const { good, bad, view } = useReward(star);
  const [game, setGame] = useState<"odd" | "pattern" | "memory">("odd");
  const [pr, setPr] = useState(patternRound);
  const [pWrong, setPWrong] = useState<string[]>([]);
  const [pDone, setPDone] = useState(false);

  // Ortiqchasini top
  const [r, setR] = useState(oddRound);
  const [wrong, setWrong] = useState<string[]>([]);
  const [showWhy, setShowWhy] = useState(false);
  const pickOdd = (x: string) => {
    if (x === r.odd) {
      good();
      setShowWhy(true);
      setTimeout(() => { setR(oddRound()); setWrong([]); setShowWhy(false); }, 1800);
    } else {
      bad();
      setWrong((w) => [...w, x]);
    }
  };

  // Xotira
  const [size, setSize] = useState(6);
  const [deck, setDeck] = useState<CardT[]>(() => newDeck(6));
  const [moves, setMoves] = useState(0);
  const openCards = deck.filter((c) => c.open && !c.done);
  const finished = deck.every((c) => c.done);
  const openKey = openCards.map((c) => c.id).join(",");

  useEffect(() => {
    if (openCards.length !== 2) return;
    const [a, b] = openCards;
    const t = setTimeout(() => {
      if (a.pic === b.pic) {
        tone(784, 0.2, "triangle");
        setDeck((d) => d.map((c) => (c.id === a.id || c.id === b.id ? { ...c, done: true } : c)));
      } else {
        setDeck((d) => d.map((c) => (c.id === a.id || c.id === b.id ? { ...c, open: false } : c)));
      }
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openKey]);

  useEffect(() => {
    if (finished && deck.length) good();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const flip = (c: CardT) => {
    if (c.open || c.done || openCards.length >= 2) return;
    click();
    setMoves((m) => m + 1);
    setDeck((d) => d.map((x) => (x.id === c.id ? { ...x, open: true } : x)));
  };
  const restart = (n = size) => {
    setSize(n);
    setDeck(newDeck(n));
    setMoves(0);
  };

  return (
    <main className="kid-page">
      <div className="kid-modes" role="tablist" aria-label="O‘yin">
        <button type="button" role="tab" aria-selected={game === "odd"} className={`kid-mode ${game === "odd" ? "kid-mode--on" : ""}`} onClick={() => { setGame("odd"); speak("Qaysi biri ortiqcha?"); }}>🔍 Ortiqchasini top</button>
        <button type="button" role="tab" aria-selected={game === "pattern"} className={`kid-mode ${game === "pattern" ? "kid-mode--on" : ""}`} onClick={() => { setGame("pattern"); speak("Keyingisi nima bo‘ladi?"); }}>➡️ Keyingisi nima?</button>
        <button type="button" role="tab" aria-selected={game === "memory"} className={`kid-mode ${game === "memory" ? "kid-mode--on" : ""}`} onClick={() => { setGame("memory"); speak("Bir xil rasmlarni top"); }}>🧠 Xotira o‘yini</button>
      </div>

      {game === "pattern" ? (
        <div className="kid-game">
          <p className="kid-q">Keyingisi nima bo‘ladi?</p>
          <div className="pattern">
            {pr.seq.map((x, i) => <span key={i} className="pattern__item">{x}</span>)}
            <span className={`pattern__item pattern__item--q ${pDone ? "pattern__item--ok" : ""}`}>{pDone ? pr.answer : "?"}</span>
          </div>
          <div className="kid-opts kid-opts--big">
            {pr.opts.map((x) => (
              <button
                key={x}
                type="button"
                className={`kid-opt kid-opt--emoji ${pWrong.includes(x) ? "kid-opt--wrong" : ""}`}
                disabled={pWrong.includes(x) || pDone}
                onClick={() => {
                  if (x === pr.answer) {
                    good();
                    setPDone(true);
                    setTimeout(() => { setPr(patternRound()); setPWrong([]); setPDone(false); }, 1400);
                  } else {
                    bad();
                    setPWrong((w) => [...w, x]);
                  }
                }}
              >
                {x}
              </button>
            ))}
          </div>
        </div>
      ) : game === "odd" ? (
        <div className="kid-game">
          <p className="kid-q">Qaysi biri ortiqcha?</p>
          <div className="kid-opts kid-opts--big">
            {r.items.map((x) => (
              <button key={x} type="button" className={`kid-opt kid-opt--emoji ${wrong.includes(x) ? "kid-opt--wrong" : ""} ${showWhy && x === r.odd ? "kid-opt--right" : ""}`} disabled={wrong.includes(x)} onClick={() => pickOdd(x)}>
                {x}
              </button>
            ))}
          </div>
          {showWhy && <p className="kid-done">{r.why}!</p>}
        </div>
      ) : (
        <div className="kid-game">
          <div className="memory-bar">
            <span>Urinishlar: <b>{Math.floor(moves / 2)}</b></span>
            <span className="memory-size">
              {[4, 6, 8].map((n) => (
                <button key={n} type="button" className={`kid-chip ${size === n ? "kid-chip--on" : ""}`} onClick={() => restart(n)}>{n * 2} ta</button>
              ))}
            </span>
          </div>
          <div className={`memory memory--${size}`}>
            {deck.map((c) => (
              <button key={c.id} type="button" className={`memory__card ${c.open || c.done ? "memory__card--open" : ""} ${c.done ? "memory__card--done" : ""}`} onClick={() => flip(c)} aria-label={c.open || c.done ? c.pic : "yopiq karta"}>
                <span className="memory__back" aria-hidden="true">?</span>
                <span className="memory__front" aria-hidden="true">{c.pic}</span>
              </button>
            ))}
          </div>
          {finished && (
            <div className="kid-done-box">
              <p className="kid-done">Hammasini topding! 🎉</p>
              <button type="button" className="kid-btn kid-btn--wide" onClick={() => restart()}>Yana o‘ynash</button>
            </div>
          )}
        </div>
      )}
      {view}
    </main>
  );
}
