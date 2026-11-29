"use client";

import { useEffect, useRef, type PointerEvent } from "react";

const W = 320;
const H = 320;

/**
 * Harfni barmoq yoki sichqoncha bilan chizish.
 * Och rangdagi harf ustidan yuriladi; "Tekshirish"da harfning qancha qismi
 * qoplangani hisoblanadi (oddiy piksel taqqoslash).
 */
export function TraceLetter({ letter, color, onCheck }: { letter: string; color: string; onCheck: (ok: boolean) => void }) {
  const base = useRef<HTMLCanvasElement>(null);
  const ink = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);

  const fontSize = letter.length > 1 ? 190 : 250;

  useEffect(() => {
    const b = base.current?.getContext("2d");
    const i = ink.current?.getContext("2d");
    if (!b || !i) return;
    b.clearRect(0, 0, W, H);
    i.clearRect(0, 0, W, H);
    // Yo‘l-yo‘l chiziq (daftar kabi)
    b.strokeStyle = "#E3E8F4";
    b.lineWidth = 2;
    [70, 160, 250].forEach((y) => { b.beginPath(); b.moveTo(10, y); b.lineTo(W - 10, y); b.stroke(); });
    b.fillStyle = "#E9ECF5";
    b.font = `900 ${fontSize}px Nunito, system-ui, sans-serif`;
    b.textAlign = "center";
    b.textBaseline = "middle";
    b.fillText(letter, W / 2, H / 2 + 12);
    b.setLineDash([8, 10]);
    b.strokeStyle = "#B8C0D6";
    b.lineWidth = 3;
    b.strokeText(letter, W / 2, H / 2 + 12);
  }, [letter, fontSize]);

  const pos = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    last.current = pos(e);
    move(e);
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = ink.current?.getContext("2d");
    if (!drawing.current || !c || !last.current) return;
    const p = pos(e);
    c.strokeStyle = color;
    c.lineWidth = 26;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(last.current.x, last.current.y);
    c.lineTo(p.x + 0.01, p.y + 0.01);
    c.stroke();
    last.current = p;
  };
  const up = () => {
    drawing.current = false;
    last.current = null;
  };

  const clear = () => ink.current?.getContext("2d")?.clearRect(0, 0, W, H);

  const check = () => {
    // Harf niqobini alohida chizib, qoplanishni sanaymiz
    const mask = document.createElement("canvas");
    mask.width = W;
    mask.height = H;
    const m = mask.getContext("2d");
    const i = ink.current?.getContext("2d");
    if (!m || !i) return;
    m.fillStyle = "#000";
    m.font = `900 ${fontSize}px Nunito, system-ui, sans-serif`;
    m.textAlign = "center";
    m.textBaseline = "middle";
    m.fillText(letter, W / 2, H / 2 + 12);
    const md = m.getImageData(0, 0, W, H).data;
    const id = i.getImageData(0, 0, W, H).data;
    let total = 0, covered = 0, outside = 0, drawn = 0;
    for (let k = 3; k < md.length; k += 16) {
      const inLetter = md[k] > 0;
      const inked = id[k] > 0;
      if (inLetter) { total++; if (inked) covered++; }
      if (inked) { drawn++; if (!inLetter) outside++; }
    }
    const coverage = total ? covered / total : 0;
    const messy = drawn ? outside / drawn : 1;
    onCheck(coverage > 0.5 && messy < 0.6);
  };

  return (
    <div className="trace">
      <div className="trace__board">
        <canvas ref={base} width={W} height={H} aria-hidden="true" />
        <canvas ref={ink} width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} aria-label={`${letter} harfini chizish maydoni`} />
      </div>
      <div className="story__nav">
        <button type="button" className="kid-btn kid-btn--wide" onClick={clear}>🗑️ Qaytadan</button>
        <button type="button" className="kid-btn kid-btn--wide kid-btn--play" onClick={check}>✔ Tekshirish</button>
      </div>
    </div>
  );
}
