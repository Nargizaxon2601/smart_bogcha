"use client";

import { useState } from "react";
import { useReward } from "@/components/kid/Reward";
import { speak, stopSpeaking, click } from "@/lib/kid/sound";
import { useKid } from "../useKid";

/* Smart Bog‘cha uchun yozilgan qisqa ertaklar (mualliflik huquqidan xoli). */
type Story = {
  id: string;
  title: string;
  cover: string;
  color: string;
  pages: { pic: string; text: string }[];
  question: { q: string; options: string[]; answer: number };
};

const STORIES: Story[] = [
  {
    id: "quyoncha",
    title: "Saxiy quyoncha",
    cover: "🐇",
    color: "#FF8A2B",
    pages: [
      { pic: "🐇🥕🥕🥕", text: "Bir bor ekan, bir yo‘q ekan, o‘rmonda Paxmoq ismli quyoncha yashar ekan. Bir kuni u bog‘dan uchta katta sabzi topibdi." },
      { pic: "🐇🥕   🦔", text: "Uyiga ketayotsa, yo‘lda kichkina tipratikan yig‘lab o‘tirgan ekan. — Nega yig‘layapsan? — deb so‘rabdi Paxmoq. — Qornim och, — debdi tipratikan." },
      { pic: "🐇🤝🦔🥕", text: "Paxmoq o‘ylab ham o‘tirmay, bitta sabzini tipratikanga beribdi. Tipratikan xursand bo‘lib: — Rahmat, do‘stim! — debdi." },
      { pic: "🐇🦔🐿️🌳", text: "Kech kirganda Paxmoqning uyi yonida tipratikan va uning do‘stlari yong‘oq olib kelishibdi. Endi Paxmoqning sabzisi ham, do‘stlari ham ko‘p ekan!" },
    ],
    question: { q: "Paxmoq tipratikanga nima berdi?", options: ["🥕 Sabzi", "🍎 Olma", "🌰 Yong‘oq"], answer: 0 },
  },
  {
    id: "bulut",
    title: "Kichkina bulut",
    cover: "☁️",
    color: "#2F6BFF",
    pages: [
      { pic: "☁️☀️", text: "Osmonda kichkina oppoq bulut suzib yurar ekan. U o‘zini juda kichkina va hech kimga keraksiz deb o‘ylar ekan." },
      { pic: "☁️  🌷🥀🌷", text: "Bir kuni u pastga qarasa, bog‘dagi gullar boshini egib, so‘lib qolganini ko‘ribdi. Yer qurib qolgan ekan." },
      { pic: "🌧️💧💧", text: "Bulutcha bor kuchini yig‘ib, gullarga yomg‘ir yog‘diribdi. Tomchilar tip-tip, tip-tip deb tushibdi." },
      { pic: "🌈🌷🌻🌸", text: "Gullar ko‘zini ochib, quyoshga jilmayibdi. Osmonda kamalak paydo bo‘libdi. Bulutcha tushunibdi: kichkina bo‘lsang ham, katta yaxshilik qilsa bo‘lar ekan!" },
    ],
    question: { q: "Bulutcha gullarga qanday yordam berdi?", options: ["🌬️ Shamol bilan", "🌧️ Yomg‘ir bilan", "☀️ Quyosh bilan"], answer: 1 },
  },
  {
    id: "rostgoy",
    title: "Rostgo‘y Alisher",
    cover: "🧒",
    color: "#14915F",
    pages: [
      { pic: "🧒⚽🏠", text: "Alisher hovlida koptok o‘ynayotgan ekan. Koptok sakrab borib, derazadagi buvisining sevimli guldonini sindirib qo‘yibdi." },
      { pic: "🧒💭🏺", text: "Alisher qo‘rqib ketibdi. «Hech kim ko‘rmadi, mushukcha sindirdi deyman», deb o‘ylabdi. Lekin ko‘ngli g‘ash bo‘libdi." },
      { pic: "🧒👵", text: "U buvisining oldiga borib: — Buvijon, kechiring, guldonni men sindirib qo‘ydim, — debdi." },
      { pic: "👵🤗🧒", text: "Buvisi uni bag‘riga bosibdi: — Rost gapirganing guldondan ham qimmatli, bolajonim. Keling, birga yangi gul ekamiz! — debdi." },
    ],
    question: { q: "Alisher nima qildi?", options: ["🙈 Yashirindi", "🐱 Mushukni aybladi", "🗣️ Rostini aytdi"], answer: 2 },
  },
];

export default function Stories() {
  const { star } = useKid("ertaklar");
  const { good, bad, view } = useReward(star);
  const [story, setStory] = useState<Story | null>(null);
  const [page, setPage] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);

  const open = (s: Story) => {
    click();
    setStory(s);
    setPage(0);
    setWrong([]);
    setSolved(false);
    speak(s.title);
  };
  const go = (p: number) => {
    stopSpeaking();
    setPage(p);
  };

  if (!story) {
    return (
      <main className="kid-page">
        <div className="books">
          {STORIES.map((s) => (
            <button key={s.id} type="button" className="book" style={{ background: s.color }} onClick={() => open(s)}>
              <span className="book__cover" aria-hidden="true">{s.cover}</span>
              <span className="book__title">{s.title}</span>
            </button>
          ))}
        </div>
      </main>
    );
  }

  const isQuiz = page === story.pages.length;
  const p = story.pages[page];

  return (
    <main className="kid-page">
      <div className="story" style={{ ["--k" as string]: story.color } as React.CSSProperties}>
        <div className="story__head">
          <button type="button" className="kid-btn" onClick={() => { stopSpeaking(); setStory(null); }} aria-label="Ertaklar ro‘yxatiga">‹</button>
          <b>{story.title}</b>
          <span className="story__dots" aria-label={`${Math.min(page + 1, story.pages.length)} / ${story.pages.length}`}>
            {story.pages.map((_, i) => <i key={i} className={i <= page ? "on" : ""} />)}
          </span>
        </div>

        {!isQuiz ? (
          <>
            <div className="story__pic" aria-hidden="true">{p.pic}</div>
            <p className="story__text">{p.text}</p>
            <div className="story__nav">
              <button type="button" className="kid-btn kid-btn--wide" disabled={page === 0} onClick={() => go(page - 1)}>‹ Orqaga</button>
              <button type="button" className="kid-btn kid-btn--wide kid-btn--play" onClick={() => speak(p.text)}>🔊 O‘qib ber</button>
              <button type="button" className="kid-btn kid-btn--wide" onClick={() => go(page + 1)}>{page === story.pages.length - 1 ? "Savol ›" : "Keyingi ›"}</button>
            </div>
          </>
        ) : (
          <div className="kid-game">
            <button type="button" className="kid-q kid-q--btn" onClick={() => speak(story.question.q)}>🔊 {story.question.q}</button>
            <div className="kid-opts kid-opts--col">
              {story.question.options.map((o, i) => (
                <button
                  key={o}
                  type="button"
                  className={`kid-opt kid-opt--text ${wrong.includes(i) ? "kid-opt--wrong" : ""} ${solved && i === story.question.answer ? "kid-opt--right" : ""}`}
                  disabled={wrong.includes(i) || solved}
                  onClick={() => {
                    if (i === story.question.answer) {
                      good();
                      setSolved(true);
                    } else {
                      bad();
                      setWrong((w) => [...w, i]);
                    }
                  }}
                >
                  {o}
                </button>
              ))}
            </div>
            {solved && (
              <div className="kid-done-box">
                <button type="button" className="kid-btn kid-btn--wide" onClick={() => setStory(null)}>Boshqa ertak</button>
                <button type="button" className="kid-btn kid-btn--wide" onClick={() => go(0)}>Qaytadan o‘qish</button>
              </div>
            )}
          </div>
        )}
      </div>
      {view}
    </main>
  );
}
