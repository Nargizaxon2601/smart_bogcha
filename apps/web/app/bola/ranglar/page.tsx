"use client";

import { useState } from "react";
import { useReward } from "@/components/kid/Reward";
import { sample, speak, click } from "@/lib/kid/sound";
import { useKid } from "../useKid";

const COLORS = [
  { name: "Qizil", hex: "#F03E3E" }, { name: "Sariq", hex: "#FFD43B" }, { name: "Ko‘k", hex: "#1C7ED6" },
  { name: "Yashil", hex: "#2FB344" }, { name: "To‘q sariq", hex: "#FD7E14" }, { name: "Binafsha", hex: "#7048E8" },
  { name: "Pushti", hex: "#F783AC" }, { name: "Jigarrang", hex: "#8B5A2B" }, { name: "Qora", hex: "#212529" }, { name: "Oq", hex: "#FFFFFF" },
];

const SHAPES: { name: string; d: string }[] = [
  { name: "Doira", d: "M50 10a40 40 0 1 0 0.01 0z" },
  { name: "Kvadrat", d: "M14 14h72v72H14z" },
  { name: "Uchburchak", d: "M50 10l42 76H8z" },
  { name: "Yulduz", d: "M50 6l12 30 32 2-25 20 9 32-28-18-28 18 9-32L6 38l32-2z" },
  { name: "Yurak", d: "M50 88S8 62 8 34a21 21 0 0 1 42-6 21 21 0 0 1 42 6c0 28-42 54-42 54z" },
  { name: "Romb", d: "M50 6l40 44-40 44-40-44z" },
  { name: "To‘rtburchak", d: "M6 26h88v48H6z" },
  { name: "Oval", d: "M50 22c24 0 42 13 42 28S74 78 50 78 8 65 8 50s18-28 42-28z" },
];

type Kind = "rang" | "shakl";

function Shape({ d, fill, size = 90 }: { d: string; fill: string; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <path d={d} fill={fill} stroke="#1F2747" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

function makeRound(kind: Kind) {
  const list = kind === "rang" ? COLORS.map((c) => c.name) : SHAPES.map((s) => s.name);
  const opts = sample(list, 4);
  return { kind, answer: opts[Math.floor(Math.random() * 4)], opts };
}

export default function ColorsShapes() {
  const { star } = useKid("ranglar");
  const { good, bad, view } = useReward(star);
  const [mode, setMode] = useState<"learn" | "play">("learn");
  const [round, setRound] = useState(() => makeRound("rang"));
  const [wrong, setWrong] = useState<string[]>([]);

  const ask = (r: ReturnType<typeof makeRound>) => speak(r.kind === "rang" ? `${r.answer} rangni top` : `${r.answer}ni top`);
  const next = () => {
    const r = makeRound(Math.random() < 0.5 ? "rang" : "shakl");
    setRound(r);
    setWrong([]);
    ask(r);
  };
  const pick = (name: string) => {
    if (name === round.answer) {
      good();
      setTimeout(next, 1200);
    } else {
      bad();
      setWrong((w) => [...w, name]);
    }
  };
  const colorOf = (name: string) => COLORS.find((c) => c.name === name)?.hex ?? "#ccc";
  const shapeOf = (name: string) => SHAPES.find((s) => s.name === name)?.d ?? "";
  const shapeFill = ["#FF8A2B", "#2F6BFF", "#1FB97A", "#E0469C"];

  return (
    <main className="kid-page">
      <div className="kid-modes" role="tablist" aria-label="Rejim">
        <button type="button" role="tab" aria-selected={mode === "learn"} className={`kid-mode ${mode === "learn" ? "kid-mode--on" : ""}`} onClick={() => setMode("learn")}>📖 O‘rganamiz</button>
        <button type="button" role="tab" aria-selected={mode === "play"} className={`kid-mode ${mode === "play" ? "kid-mode--on" : ""}`} onClick={() => { setMode("play"); ask(round); }}>🎮 Topamiz</button>
      </div>

      {mode === "learn" ? (
        <>
          <h2 className="kid-h">Ranglar</h2>
          <div className="swatches">
            {COLORS.map((c) => (
              <button key={c.name} type="button" className="swatch" onClick={() => { click(); speak(c.name); }}>
                <span className="swatch__dot" style={{ background: c.hex }} />
                {c.name}
              </button>
            ))}
          </div>
          <h2 className="kid-h">Shakllar</h2>
          <div className="swatches">
            {SHAPES.map((s, i) => (
              <button key={s.name} type="button" className="swatch swatch--shape" onClick={() => { click(); speak(s.name); }}>
                <Shape d={s.d} fill={shapeFill[i % 4]} size={70} />
                {s.name}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="kid-game">
          <button type="button" className="kid-q kid-q--btn" onClick={() => ask(round)}>
            🔊 {round.kind === "rang" ? <><b>{round.answer}</b> rangni top!</> : <><b>{round.answer}</b>ni top!</>}
          </button>
          <div className="kid-opts kid-opts--big">
            {round.opts.map((name, i) => (
              <button key={name} type="button" className={`kid-opt kid-opt--pic ${wrong.includes(name) ? "kid-opt--wrong" : ""}`} disabled={wrong.includes(name)} onClick={() => pick(name)} aria-label={round.kind === "rang" ? "rang" : "shakl"}>
                {round.kind === "rang" ? <span className="swatch__dot swatch__dot--big" style={{ background: colorOf(name) }} /> : <Shape d={shapeOf(name)} fill={shapeFill[i]} />}
              </button>
            ))}
          </div>
        </div>
      )}
      {view}
    </main>
  );
}
