"use client";

import { useState } from "react";
import { useReward } from "@/components/kid/Reward";
import { speak } from "@/lib/kid/sound";
import { useKid } from "../useKid";

type Case = { topic: string; pic: string; q: string; options: { t: string; ok: boolean }[]; lesson: string };

const CASES: Case[] = [
  { topic: "Mehribonlik", pic: "👧😢🧸", q: "Do‘sting yiqilib, yig‘layapti. Nima qilasan?", options: [{ t: "Yordam beraman va yupataman", ok: true }, { t: "Kulib qo‘yaman", ok: false }, { t: "O‘ynashda davom etaman", ok: false }], lesson: "Mehribon bola do‘stiga yordam beradi." },
  { topic: "Rostgo‘ylik", pic: "🧒🍪❓", q: "Onang pishiriqni kim yeganini so‘rayapti. Sen yegansan. Nima deysan?", options: [{ t: "Mushuk yedi, deyman", ok: false }, { t: "Rostini aytaman: men yedim", ok: true }, { t: "Indamay turaman", ok: false }], lesson: "Rost gapirish — eng yaxshi odat." },
  { topic: "Hurmat", pic: "👴🚌🧑", q: "Avtobusda bobo tik turibdi, sen o‘tiribsan. Nima qilasan?", options: [{ t: "Joyimni bobomga beraman", ok: true }, { t: "Derazaga qarab o‘tiraveraman", ok: false }], lesson: "Kattalarni hurmat qilamiz." },
  { topic: "Salomlashish", pic: "🧒👩‍🏫🌅", q: "Ertalab bog‘chaga kelding. Tarbiyachingni ko‘rding. Nima deysan?", options: [{ t: "Hech narsa demayman", ok: false }, { t: "Assalomu alaykum!", ok: true }], lesson: "Odobli bola birinchi bo‘lib salom beradi." },
  { topic: "Baham ko‘rish", pic: "🧒🍎🍎👦", q: "Senda ikkita olma bor, do‘stingda yo‘q. Nima qilasan?", options: [{ t: "Ikkalasini o‘zim yeyman", ok: false }, { t: "Bittasini do‘stimga beraman", ok: true }], lesson: "Baham ko‘rsak, quvonch ikki barobar bo‘ladi." },
  { topic: "Tartib", pic: "🧸🚗🧩🧺", q: "O‘yin tugadi. O‘yinchoqlar sochilib yotibdi. Nima qilasan?", options: [{ t: "Joyiga yig‘ib qo‘yaman", ok: true }, { t: "Shundayligicha qoldiraman", ok: false }], lesson: "Tartibli bo‘lish — chiroyli odat." },
  { topic: "Minnatdorlik", pic: "👩🎁🧒", q: "Buving senga sovg‘a berdi. Nima deysan?", options: [{ t: "Rahmat, buvijon!", ok: true }, { t: "Boshqasini xohlardim", ok: false }], lesson: "Yaxshilikka rahmat aytamiz." },
  { topic: "Tabiatni asrash", pic: "🌳🍬🗑️", q: "Konfet qog‘ozini qayerga tashlaysan?", options: [{ t: "Yerga tashlayman", ok: false }, { t: "Axlat qutisiga tashlayman", ok: true }], lesson: "Ona tabiatni toza saqlaymiz." },
];

export default function Manners() {
  const { star } = useKid("odob");
  const { good, bad, view } = useReward(star);
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const c = CASES[i];

  const next = () => {
    const n = (i + 1) % CASES.length;
    setI(n);
    setWrong([]);
    setSolved(false);
    speak(CASES[n].q);
  };

  return (
    <main className="kid-page">
      <div className="kid-game">
        <span className="kid-topic">{c.topic} · {i + 1}/{CASES.length}</span>
        <div className="kid-card kid-card--q">
          <span className="kid-card__pic" aria-hidden="true">{c.pic}</span>
        </div>
        <button type="button" className="kid-q kid-q--btn" onClick={() => speak(c.q)}>🔊 {c.q}</button>
        <div className="kid-opts kid-opts--col">
          {c.options.map((o, k) => (
            <button
              key={o.t}
              type="button"
              className={`kid-opt kid-opt--text ${wrong.includes(k) ? "kid-opt--wrong" : ""} ${solved && o.ok ? "kid-opt--right" : ""}`}
              disabled={wrong.includes(k) || solved}
              onClick={() => {
                if (o.ok) {
                  good();
                  setSolved(true);
                  setTimeout(() => speak(c.lesson), 1300);
                } else {
                  bad();
                  setWrong((w) => [...w, k]);
                }
              }}
            >
              {o.t}
            </button>
          ))}
        </div>
        {solved && (
          <div className="kid-done-box">
            <p className="kid-done">💛 {c.lesson}</p>
            <button type="button" className="kid-btn kid-btn--wide kid-btn--play" onClick={next}>Keyingisi ›</button>
          </div>
        )}
      </div>
      {view}
    </main>
  );
}
