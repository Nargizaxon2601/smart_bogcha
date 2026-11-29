"use client";

import { useState } from "react";
import { useReward } from "@/components/kid/Reward";
import { sample, speak, click } from "@/lib/kid/sound";
import { useKid } from "../useKid";
import { TraceLetter } from "@/components/kid/TraceLetter";

type Letter = { l: string; word: string; pic: string };
const ABC: Letter[] = [
  { l: "A", word: "Ari", pic: "🐝" }, { l: "B", word: "Baliq", pic: "🐟" }, { l: "D", word: "Daraxt", pic: "🌳" },
  { l: "E", word: "Eshik", pic: "🚪" }, { l: "F", word: "Fil", pic: "🐘" }, { l: "G", word: "Gul", pic: "🌸" },
  { l: "H", word: "Hilol", pic: "🌙" }, { l: "I", word: "It", pic: "🐕" }, { l: "J", word: "Jo‘ja", pic: "🐥" },
  { l: "K", word: "Kitob", pic: "📚" }, { l: "L", word: "Limon", pic: "🍋" }, { l: "M", word: "Mushuk", pic: "🐈" },
  { l: "N", word: "Non", pic: "🍞" }, { l: "O", word: "Olma", pic: "🍎" }, { l: "P", word: "Poyezd", pic: "🚂" },
  { l: "Q", word: "Quyon", pic: "🐇" }, { l: "R", word: "Ruchka", pic: "🖊️" }, { l: "S", word: "Sut", pic: "🥛" },
  { l: "T", word: "Tuxum", pic: "🥚" }, { l: "U", word: "Uy", pic: "🏠" }, { l: "V", word: "Velosiped", pic: "🚲" },
  { l: "X", word: "Xo‘roz", pic: "🐓" }, { l: "Y", word: "Yulduz", pic: "⭐" }, { l: "Z", word: "Zebra", pic: "🦓" },
  { l: "O‘", word: "O‘rdak", pic: "🦆" }, { l: "G‘", word: "G‘isht", pic: "🧱" }, { l: "Sh", word: "Sher", pic: "🦁" },
  { l: "Ch", word: "Chumoli", pic: "🐜" },
];
const COLORS = ["#2F6BFF", "#FF8A2B", "#E0469C", "#1FB97A", "#7B3FF2", "#FF5A5F", "#00A3BF"];

export default function Letters() {
  const { star } = useKid("harflar");
  const { good, bad, view } = useReward(star);
  const [mode, setMode] = useState<"learn" | "play" | "trace">("learn");
  const [traceIdx, setTraceIdx] = useState(0);
  const [open, setOpen] = useState<Letter | null>(null);

  const newRound = () => {
    const opts = sample(ABC, 4);
    return { answer: opts[Math.floor(Math.random() * 4)], opts };
  };
  const [round, setRound] = useState(newRound);
  const [wrong, setWrong] = useState<string[]>([]);

  const show = (x: Letter) => {
    click();
    setOpen(x);
    speak(`${x.l}. ${x.word}`);
  };

  const pick = (x: Letter) => {
    if (x.l === round.answer.l) {
      good();
      setTimeout(() => { setRound(newRound()); setWrong([]); }, 1200);
    } else {
      bad();
      setWrong((w) => [...w, x.l]);
    }
  };

  return (
    <main className="kid-page">
      <div className="kid-modes" role="tablist" aria-label="Rejim">
        <button type="button" role="tab" aria-selected={mode === "learn"} className={`kid-mode ${mode === "learn" ? "kid-mode--on" : ""}`} onClick={() => setMode("learn")}>📖 O‘rganamiz</button>
        <button type="button" role="tab" aria-selected={mode === "play"} className={`kid-mode ${mode === "play" ? "kid-mode--on" : ""}`} onClick={() => { setMode("play"); speak("Rasmdagi so‘z qaysi harf bilan boshlanadi?"); }}>🎮 O‘ynaymiz</button>
        <button type="button" role="tab" aria-selected={mode === "trace"} className={`kid-mode ${mode === "trace" ? "kid-mode--on" : ""}`} onClick={() => { setMode("trace"); speak(`${ABC[traceIdx].l} harfini chiz`); }}>✏️ Chizamiz</button>
      </div>

      {mode === "trace" ? (
        <div className="kid-game">
          <div className="trace__pick">
            <button type="button" className="kid-btn" onClick={() => setTraceIdx((i) => (i + ABC.length - 1) % ABC.length)} aria-label="Oldingi harf">‹</button>
            <span className="trace__info"><b>{ABC[traceIdx].l}</b> — {ABC[traceIdx].word} <span aria-hidden="true">{ABC[traceIdx].pic}</span></span>
            <button type="button" className="kid-btn" onClick={() => setTraceIdx((i) => (i + 1) % ABC.length)} aria-label="Keyingi harf">›</button>
          </div>
          <TraceLetter
            key={ABC[traceIdx].l}
            letter={ABC[traceIdx].l}
            color={COLORS[traceIdx % COLORS.length]}
            onCheck={(ok) => {
              if (ok) {
                good();
                setTimeout(() => setTraceIdx((i) => (i + 1) % ABC.length), 1400);
              } else {
                bad();
                speak("Harf ustidan yurib chiz");
              }
            }}
          />
        </div>
      ) : mode === "learn" ? (
        <>
          <div className="abc">
            {ABC.map((x, i) => (
              <button key={x.l} type="button" className="abc__key" style={{ background: COLORS[i % COLORS.length] }} onClick={() => show(x)} aria-label={`${x.l} — ${x.word}`}>
                {x.l}
              </button>
            ))}
          </div>
          {open && (
            <div className="kid-card kid-card--pop" key={open.l}>
              <span className="kid-card__big">{open.l}{open.l.length === 1 ? open.l.toLowerCase() : ""}</span>
              <span className="kid-card__pic" aria-hidden="true">{open.pic}</span>
              <span className="kid-card__word"><b>{open.word.slice(0, open.l.length)}</b>{open.word.slice(open.l.length)}</span>
              <button type="button" className="kid-btn kid-btn--wide" onClick={() => speak(`${open.l}. ${open.word}`)}>🔊 Yana eshitish</button>
            </div>
          )}
        </>
      ) : (
        <div className="kid-game">
          <p className="kid-q">Qaysi harf bilan boshlanadi?</p>
          <button type="button" className="kid-card kid-card--q" onClick={() => speak(round.answer.word)} aria-label={`So‘zni eshitish: ${round.answer.word}`}>
            <span className="kid-card__pic" aria-hidden="true">{round.answer.pic}</span>
            <span className="kid-card__word">_{round.answer.word.slice(round.answer.l.length)}</span>
            <small>🔊 bosib eshit</small>
          </button>
          <div className="kid-opts">
            {round.opts.map((x) => (
              <button key={x.l} type="button" className={`kid-opt ${wrong.includes(x.l) ? "kid-opt--wrong" : ""}`} disabled={wrong.includes(x.l)} onClick={() => pick(x)}>
                {x.l}
              </button>
            ))}
          </div>
        </div>
      )}
      {view}
    </main>
  );
}
