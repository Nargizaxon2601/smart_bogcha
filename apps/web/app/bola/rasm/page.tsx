"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useReward } from "@/components/kid/Reward";
import { click } from "@/lib/kid/sound";
import { useKid } from "../useKid";

const PALETTE = ["#212529", "#F03E3E", "#FD7E14", "#FFD43B", "#2FB344", "#1C7ED6", "#7048E8", "#F783AC", "#8B5A2B", "#FFFFFF"];
const SIZES = [6, 14, 28];

export default function Drawing() {
  const { star, childName } = useKid("rasm");
  const { good, view } = useReward(star);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const history = useRef<ImageData[]>([]);
  const [color, setColor] = useState(PALETTE[1]);
  const [size, setSize] = useState(SIZES[1]);
  const [eraser, setEraser] = useState(false);

  // Kanvasni konteyner o‘lchamiga moslash (retina ekranlar uchun ham)
  useEffect(() => {
    const c = canvasRef.current;
    const w = wrapRef.current;
    if (!c || !w) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = w.getBoundingClientRect();
    c.width = rect.width * dpr;
    c.height = rect.height * dpr;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, rect.width, rect.height);
  }, []);

  const pos = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const ctx = () => canvasRef.current?.getContext("2d") ?? null;

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = ctx();
    const cv = canvasRef.current;
    if (!c || !cv) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    history.current.push(c.getImageData(0, 0, cv.width, cv.height));
    if (history.current.length > 20) history.current.shift();
    drawing.current = true;
    last.current = pos(e);
    move(e);
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const c = ctx();
    if (!c || !last.current) return;
    const p = pos(e);
    c.strokeStyle = eraser ? "#FFFFFF" : color;
    c.lineWidth = eraser ? size * 2 : size;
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

  const undo = () => {
    const c = ctx();
    const img = history.current.pop();
    if (c && img) {
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.putImageData(img, 0, 0);
      c.restore();
    }
  };
  const clear = () => {
    const c = ctx();
    const cv = canvasRef.current;
    if (!c || !cv) return;
    history.current.push(c.getImageData(0, 0, cv.width, cv.height));
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#fff";
    c.fillRect(0, 0, cv.width, cv.height);
    c.restore();
  };
  const save = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = `${childName.replace(/\s+/g, "-")}-rasm.png`;
    a.click();
    good();
  };

  return (
    <main className="kid-page kid-page--draw">
      <div className="draw-tools">
        <div className="draw-palette" role="radiogroup" aria-label="Rang">
          {PALETTE.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={!eraser && color === c} aria-label={c} className={`draw-color ${!eraser && color === c ? "draw-color--on" : ""}`} style={{ background: c }} onClick={() => { click(); setColor(c); setEraser(false); }} />
          ))}
        </div>
        <div className="draw-row">
          {SIZES.map((s) => (
            <button key={s} type="button" className={`draw-size ${size === s ? "draw-size--on" : ""}`} onClick={() => setSize(s)} aria-label={`Qalinlik ${s}`}>
              <span style={{ width: s, height: s, background: eraser ? "#adb5bd" : color }} />
            </button>
          ))}
          <button type="button" className={`kid-btn ${eraser ? "kid-btn--on" : ""}`} onClick={() => setEraser((x) => !x)} aria-pressed={eraser}>🧽 O‘chirg‘ich</button>
          <button type="button" className="kid-btn" onClick={undo}>↶ Bekor</button>
          <button type="button" className="kid-btn" onClick={clear}>🗑️ Tozalash</button>
          <button type="button" className="kid-btn kid-btn--play" onClick={save}>✔ Tayyor! Saqlash</button>
        </div>
      </div>
      <div className="draw-board" ref={wrapRef}>
        <canvas ref={canvasRef} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} aria-label="Rasm chizish maydoni" />
      </div>
      {view}
    </main>
  );
}
