"use client";

import { useState } from "react";
import { useReward } from "@/components/kid/Reward";
import { Mascot } from "@/components/kid/Mascot";
import { speak, sample, shuffle, click } from "@/lib/kid/sound";
import { useKid } from "../useKid";

type Tab = "tanish" | "bola" | "uy";

const ANIMALS = [
  { pic: "🐄", name: "Sigir", fact: "Sigir bizga sut beradi." },
  { pic: "🐎", name: "Ot", fact: "Ot tez yuguradi." },
  { pic: "🐑", name: "Qo‘y", fact: "Qo‘ydan jun olinadi." },
  { pic: "🐔", name: "Tovuq", fact: "Tovuq tuxum qo‘yadi." },
  { pic: "🐫", name: "Tuya", fact: "Tuya cho‘lda uzoq suv ichmay yura oladi." },
  { pic: "🐕", name: "It", fact: "It — insonning sodiq do‘sti." },
  { pic: "🐈", name: "Mushuk", fact: "Mushuk sichqon tutadi." },
  { pic: "🐻", name: "Ayiq", fact: "Ayiq qishda uxlaydi." },
  { pic: "🦊", name: "Tulki", fact: "Tulki juda ayyor." },
  { pic: "🐘", name: "Fil", fact: "Fil — eng katta quruqlik hayvoni." },
  { pic: "🦒", name: "Jirafa", fact: "Jirafaning bo‘yni juda uzun." },
  { pic: "🐧", name: "Pingvin", fact: "Pingvin ucha olmaydi, lekin yaxshi suzadi." },
];

const BABIES = [
  { baby: "Jo‘ja", bpic: "🐥", mom: "Tovuq", mpic: "🐔" },
  { baby: "Kuchukcha", bpic: "🐶", mom: "It", mpic: "🐕" },
  { baby: "Mushukcha", bpic: "🐱", mom: "Mushuk", mpic: "🐈" },
  { baby: "Buzoq", bpic: "🐮", mom: "Sigir", mpic: "🐄" },
  { baby: "Toy", bpic: "🐴", mom: "Ot", mpic: "🐎" },
  { baby: "Quyoncha", bpic: "🐰", mom: "Quyon", mpic: "🐇" },
  { baby: "Ayiqcha", bpic: "🧸", mom: "Ayiq", mpic: "🐻" },
];

const HOMES = [
  { id: "suv", pic: "🌊", name: "Suvda" },
  { id: "chol", pic: "🏜️", name: "Cho‘lda" },
  { id: "ormon", pic: "🌲", name: "O‘rmonda" },
  { id: "ferma", pic: "🏡", name: "Fermada" },
  { id: "muz", pic: "❄️", name: "Muzlikda" },
  { id: "tropik", pic: "🌴", name: "Issiq o‘rmonda" },
];
const LIVES = [
  { pic: "🐟", name: "Baliq", home: "suv" }, { pic: "🐳", name: "Kit", home: "suv" }, { pic: "🐫", name: "Tuya", home: "chol" },
  { pic: "🦂", name: "Chayon", home: "chol" }, { pic: "🐻", name: "Ayiq", home: "ormon" }, { pic: "🦊", name: "Tulki", home: "ormon" },
  { pic: "🐄", name: "Sigir", home: "ferma" }, { pic: "🐔", name: "Tovuq", home: "ferma" }, { pic: "🐧", name: "Pingvin", home: "muz" },
  { pic: "🦌", name: "Shimol bug‘usi", home: "muz" }, { pic: "🐒", name: "Maymun", home: "tropik" }, { pic: "🦜", name: "To‘tiqush", home: "tropik" },
];

function babyRound() {
  const b = BABIES[Math.floor(Math.random() * BABIES.length)];
  const others = sample(BABIES.filter((x) => x.mom !== b.mom), 2);
  return { b, opts: shuffle([b, ...others]) };
}
function homeRound() {
  const a = LIVES[Math.floor(Math.random() * LIVES.length)];
  const right = HOMES.find((h) => h.id === a.home)!;
  const opts = shuffle([right, ...sample(HOMES.filter((h) => h.id !== a.home), 2)]);
  return { a, opts };
}

export default function Animals() {
  const { star } = useKid("hayvonlar");
  const { good, bad, view } = useReward(star);
  const [tab, setTab] = useState<Tab>("tanish");
  const [br, setBr] = useState(babyRound);
  const [hr, setHr] = useState(homeRound);
  const [wrong, setWrong] = useState<string[]>([]);

  const answer = (ok: boolean, key: string, next: () => void) => {
    if (ok) {
      good();
      setTimeout(() => { next(); setWrong([]); }, 1300);
    } else {
      bad();
      setWrong((w) => [...w, key]);
    }
  };

  return (
    <main className="kid-page">
      <div className="kid-modes" role="tablist" aria-label="O‘yin">
        <button type="button" role="tab" aria-selected={tab === "tanish"} className={`kid-mode ${tab === "tanish" ? "kid-mode--on" : ""}`} onClick={() => setTab("tanish")}>👋 Tanishamiz</button>
        <button type="button" role="tab" aria-selected={tab === "bola"} className={`kid-mode ${tab === "bola" ? "kid-mode--on" : ""}`} onClick={() => { setTab("bola"); setWrong([]); speak(`${br.b.baby} kimning bolasi?`); }}>🐣 Kimning bolasi?</button>
        <button type="button" role="tab" aria-selected={tab === "uy"} className={`kid-mode ${tab === "uy" ? "kid-mode--on" : ""}`} onClick={() => { setTab("uy"); setWrong([]); speak(`${hr.a.name} qayerda yashaydi?`); }}>🏠 Qayerda yashaydi?</button>
      </div>

      {tab === "tanish" && (
        <div className="facts">
          {ANIMALS.map((a) => (
            <button key={a.name} type="button" className="fact fact--animal" onClick={() => { click(); speak(`${a.name}. ${a.fact}`); }}>
              <span className="fact__pic" aria-hidden="true">{a.pic}</span>
              <b>{a.name}</b>
              <span>{a.fact}</span>
            </button>
          ))}
        </div>
      )}

      {tab === "bola" && (
        <div className="kid-game">
          <Mascot say={`${br.b.baby} kimning bolasi?`} mood="think" size={90} />
          <div className="kid-card kid-card--q" onClick={() => speak(br.b.baby)}>
            <span className="kid-card__pic" aria-hidden="true">{br.b.bpic}</span>
            <span className="kid-card__word">{br.b.baby}</span>
          </div>
          <div className="kid-opts kid-opts--big">
            {br.opts.map((o) => (
              <button key={o.mom} type="button" className={`kid-opt kid-opt--named ${wrong.includes(o.mom) ? "kid-opt--wrong" : ""}`} disabled={wrong.includes(o.mom)} onClick={() => answer(o.mom === br.b.mom, o.mom, () => { const r = babyRound(); setBr(r); speak(`${r.b.baby} kimning bolasi?`); })}>
                <span aria-hidden="true">{o.mpic}</span>
                <small>{o.mom}</small>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === "uy" && (
        <div className="kid-game">
          <Mascot say={`${hr.a.name} qayerda yashaydi?`} mood="think" size={90} />
          <div className="kid-card kid-card--q" onClick={() => speak(hr.a.name)}>
            <span className="kid-card__pic" aria-hidden="true">{hr.a.pic}</span>
            <span className="kid-card__word">{hr.a.name}</span>
          </div>
          <div className="kid-opts kid-opts--big">
            {hr.opts.map((h) => (
              <button key={h.id} type="button" className={`kid-opt kid-opt--named ${wrong.includes(h.id) ? "kid-opt--wrong" : ""}`} disabled={wrong.includes(h.id)} onClick={() => answer(h.id === hr.a.home, h.id, () => { const r = homeRound(); setHr(r); speak(`${r.a.name} qayerda yashaydi?`); })}>
                <span aria-hidden="true">{h.pic}</span>
                <small>{h.name}</small>
              </button>
            ))}
          </div>
        </div>
      )}
      {view}
    </main>
  );
}
