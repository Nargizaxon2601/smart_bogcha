"use client";

import { useState } from "react";
import { useReward } from "@/components/kid/Reward";
import { Mascot } from "@/components/kid/Mascot";
import { speak, click, shuffle } from "@/lib/kid/sound";
import { useKid } from "../useKid";

type Tab = "bayroq" | "qadriyat" | "bayram" | "savol";

/* ---------- Bayroqni bo‘yash ---------- */
const PAINTS = [
  { name: "Ko‘k", hex: "#0099B5" },
  { name: "Oq", hex: "#FFFFFF" },
  { name: "Yashil", hex: "#1EB53A" },
  { name: "Qizil", hex: "#CE1126" },
  { name: "Sariq", hex: "#FFD43B" },
  { name: "Qora", hex: "#212529" },
];
type Part = "top" | "line1" | "mid" | "line2" | "bottom";
const ANSWER: Record<Part, string> = { top: "#0099B5", line1: "#CE1126", mid: "#FFFFFF", line2: "#CE1126", bottom: "#1EB53A" };
const PART_NAME: Record<Part, string> = { top: "yuqori yo‘l", line1: "ingichka chiziq", mid: "o‘rta yo‘l", line2: "ingichka chiziq", bottom: "pastki yo‘l" };

/* 12 yulduz: 3 qator (3, 4, 5) */
const STARS: [number, number][] = [
  ...[0, 1, 2].map((i) => [118 + i * 22, 22] as [number, number]),
  ...[0, 1, 2, 3].map((i) => [96 + i * 22, 44] as [number, number]),
  ...[0, 1, 2, 3, 4].map((i) => [74 + i * 22, 66] as [number, number]),
];
const starPath = (x: number, y: number, r = 6) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return `${i ? "L" : "M"}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ") + "Z";

/* ---------- Qadriyatlar va bayramlar ---------- */
const VALUES = [
  { pic: "🍞", title: "Non", text: "Non — eng aziz ne’mat. Nonni hurmat qilamiz, uni hech qachon yerga tashlamaymiz." },
  { pic: "🤝", title: "Mehmondo‘stlik", text: "Mehmonni ochiq chehra bilan kutib olamiz, avval choy va non uzatamiz." },
  { pic: "👵", title: "Kattalarga hurmat", text: "Buvi-bobolarimiz va kattalarni hurmat qilamiz, ularning gapini tinglaymiz." },
  { pic: "👨‍👩‍👧", title: "Oila", text: "Oila — eng qadrli narsa. Ota-onamizga yordam beramiz." },
  { pic: "🍇", title: "Bog‘-rog‘lar", text: "O‘zbekiston uzum, qovun, anor va o‘riklarga boy, shirin mevalar o‘lkasi." },
  { pic: "🧵", title: "Hunarmandchilik", text: "Ustalarimiz atlas to‘qiydi, kulollar chiroyli sopol idishlar yasaydi." },
  { pic: "🕌", title: "Qadimiy shaharlar", text: "Samarqand, Buxoro va Xiva — ming yillik tarixga ega go‘zal shaharlar." },
  { pic: "🌷", title: "Navro‘z", text: "Bahor bayrami Navro‘zda sumalak pishiramiz, bir-birimizni tabriklaymiz." },
];

const HOLIDAYS = [
  { date: "1-yanvar", pic: "🎄", title: "Yangi yil", text: "Yangi yilni oila bilan quvonib kutib olamiz." },
  { date: "21-mart", pic: "🌷", title: "Navro‘z", text: "Bahor va yangilanish bayrami. Sumalak, ko‘k somsa pishiriladi." },
  { date: "9-may", pic: "🕊️", title: "Xotira va qadrlash kuni", text: "Kattalarimizni xotirlaymiz va qadrlaymiz." },
  { date: "1-iyun", pic: "🎈", title: "Bolalarni himoya qilish kuni", text: "Bu — bolalarning bayrami!" },
  { date: "1-sentabr", pic: "🎆", title: "Mustaqillik kuni", text: "Vatanimiz mustaqilligi — eng katta bayramimiz." },
  { date: "1-oktabr", pic: "🍎", title: "O‘qituvchi va murabbiylar kuni", text: "Ustozlarimizga rahmat aytamiz." },
  { date: "8-dekabr", pic: "📜", title: "Konstitutsiya kuni", text: "Davlatimizning asosiy qonuni qabul qilingan kun." },
];

const QUIZ = [
  { q: "Bayrog‘imizda nechta yulduz bor?", options: ["5", "12", "7"], answer: "12" },
  { q: "Bayrog‘imizning eng yuqorisidagi rang qaysi?", options: ["Yashil", "Ko‘k", "Qizil"], answer: "Ko‘k" },
  { q: "Navro‘z qaysi faslda nishonlanadi?", options: ["Bahorda", "Qishda", "Kuzda"], answer: "Bahorda" },
  { q: "Vatanimiz poytaxti qaysi shahar?", options: ["Samarqand", "Toshkent", "Buxoro"], answer: "Toshkent" },
  { q: "Mustaqillik kuni qachon?", options: ["1-sentabr", "1-yanvar", "21-mart"], answer: "1-sentabr" },
  { q: "Nonni nima qilamiz?", options: ["Tashlaymiz", "Hurmat qilamiz", "O‘ynaymiz"], answer: "Hurmat qilamiz" },
  { q: "Navro‘zda qaysi taom pishiriladi?", options: ["Sumalak", "Pitsa", "Muzqaymoq"], answer: "Sumalak" },
];

export default function Homeland() {
  const { star } = useKid("vatanim");
  const { good, bad, view } = useReward(star);
  const [tab, setTab] = useState<Tab>("bayroq");

  // Bayroq
  const [paint, setPaint] = useState(PAINTS[0].hex);
  const [fill, setFill] = useState<Record<Part, string>>({ top: "#F1F3F5", line1: "#F1F3F5", mid: "#F1F3F5", line2: "#F1F3F5", bottom: "#F1F3F5" });
  const [checked, setChecked] = useState(false);
  const color = (p: Part) => () => {
    click();
    setChecked(false);
    setFill((f) => ({ ...f, [p]: paint }));
  };
  const wrongParts = (Object.keys(ANSWER) as Part[]).filter((p) => fill[p] !== ANSWER[p]);
  const checkFlag = () => {
    setChecked(true);
    if (wrongParts.length === 0) {
      good();
      setTimeout(() => speak("Bu — O‘zbekiston bayrog‘i! Ko‘k — osmon, oq — tinchlik, yashil — tabiat."), 1400);
    } else {
      bad();
      speak(`${PART_NAME[wrongParts[0]]} rangini tekshirib ko‘r`);
    }
  };

  // Viktorina
  const [qi, setQi] = useState(0);
  const [order] = useState(() => shuffle(QUIZ.map((_, i) => i)));
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const q = QUIZ[order[qi % order.length]];

  return (
    <main className="kid-page">
      <div className="kid-modes" role="tablist" aria-label="Bo‘lim">
        {([["bayroq", "🎨 Bayroqni bo‘ya"], ["qadriyat", "💛 Qadriyatlar"], ["bayram", "🎉 Bayramlar"], ["savol", "❓ Savollar"]] as [Tab, string][]).map(([t, label]) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={`kid-mode ${tab === t ? "kid-mode--on" : ""}`} onClick={() => setTab(t)}>{label}</button>
        ))}
      </div>

      {tab === "bayroq" && (
        <div className="kid-game">
          <Mascot say="Bayrog‘imizni to‘g‘ri ranglar bilan bo‘ya! Rangni tanla, keyin bayroqni bos." mood="think" size={100} />
          <svg className="flag" viewBox="0 0 300 150" role="img" aria-label="Bo‘yaladigan bayroq">
            <rect x="0" y="0" width="300" height="48" fill={fill.top} onClick={color("top")} className={checked && fill.top !== ANSWER.top ? "flag__bad" : ""} />
            <rect x="0" y="48" width="300" height="5" fill={fill.line1} onClick={color("line1")} className={checked && fill.line1 !== ANSWER.line1 ? "flag__bad" : ""} />
            <rect x="0" y="53" width="300" height="44" fill={fill.mid} onClick={color("mid")} className={checked && fill.mid !== ANSWER.mid ? "flag__bad" : ""} />
            <rect x="0" y="97" width="300" height="5" fill={fill.line2} onClick={color("line2")} className={checked && fill.line2 !== ANSWER.line2 ? "flag__bad" : ""} />
            <rect x="0" y="102" width="300" height="48" fill={fill.bottom} onClick={color("bottom")} className={checked && fill.bottom !== ANSWER.bottom ? "flag__bad" : ""} />
            {/* Hilol va 12 yulduz (oq) */}
            <g pointerEvents="none" fill="#fff" stroke="#ADB5BD" strokeWidth={fill.top === "#FFFFFF" || fill.top === "#F1F3F5" ? 0.6 : 0}>
              <path d="M44 10a16 16 0 1 0 0 30a13 13 0 1 1 0-30z" />
              {STARS.map(([x, y], i) => <path key={i} d={starPath(x, y)} />)}
            </g>
            <rect x="0" y="0" width="300" height="150" fill="none" stroke="#1F2747" strokeWidth="2" pointerEvents="none" />
          </svg>
          <div className="draw-palette" role="radiogroup" aria-label="Bo‘yoq">
            {PAINTS.map((p) => (
              <button key={p.hex} type="button" role="radio" aria-checked={paint === p.hex} aria-label={p.name} className={`draw-color ${paint === p.hex ? "draw-color--on" : ""}`} style={{ background: p.hex }} onClick={() => { setPaint(p.hex); speak(p.name, 1); }} />
            ))}
          </div>
          <button type="button" className="kid-btn kid-btn--play kid-btn--wide" onClick={checkFlag}>✔ Tekshirish</button>
        </div>
      )}

      {tab === "qadriyat" && (
        <div className="facts">
          {VALUES.map((v) => (
            <button key={v.title} type="button" className="fact" onClick={() => speak(`${v.title}. ${v.text}`)}>
              <span className="fact__pic" aria-hidden="true">{v.pic}</span>
              <b>{v.title}</b>
              <span>{v.text}</span>
              <small>🔊</small>
            </button>
          ))}
        </div>
      )}

      {tab === "bayram" && (
        <ol className="holidays">
          {HOLIDAYS.map((h) => (
            <li key={h.title}>
              <button type="button" className="holiday" onClick={() => speak(`${h.date}. ${h.title}. ${h.text}`)}>
                <span className="holiday__pic" aria-hidden="true">{h.pic}</span>
                <span className="holiday__date">{h.date}</span>
                <span className="holiday__text"><b>{h.title}</b>{h.text}</span>
              </button>
            </li>
          ))}
        </ol>
      )}

      {tab === "savol" && (
        <div className="kid-game">
          <span className="kid-topic">{(qi % QUIZ.length) + 1} / {QUIZ.length}</span>
          <button type="button" className="kid-q kid-q--btn" onClick={() => speak(q.q)}>🔊 {q.q}</button>
          <div className="kid-opts kid-opts--col">
            {q.options.map((o) => (
              <button
                key={o}
                type="button"
                className={`kid-opt kid-opt--text ${wrong.includes(o) ? "kid-opt--wrong" : ""} ${solved && o === q.answer ? "kid-opt--right" : ""}`}
                disabled={wrong.includes(o) || solved}
                onClick={() => {
                  if (o === q.answer) {
                    good();
                    setSolved(true);
                    setTimeout(() => { setQi((x) => x + 1); setWrong([]); setSolved(false); }, 1500);
                  } else {
                    bad();
                    setWrong((w) => [...w, o]);
                  }
                }}
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      )}
      {view}
    </main>
  );
}
