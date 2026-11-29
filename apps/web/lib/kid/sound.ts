"use client";

/*
 * Ovozlar: so‘zlarni o‘qib berish (brauzerning nutq sintezi) va
 * kichik musiqiy signallar (Web Audio). Tashqi fayl yoki kutubxona kerak emas.
 */

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function tone(freq: number, dur = 0.35, type: OscillatorType = "sine", delay = 0, vol = 0.25) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function success() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, "triangle", i * 0.09));
}

export function oops() {
  tone(220, 0.25, "sawtooth", 0, 0.12);
  tone(180, 0.3, "sawtooth", 0.12, 0.12);
}

export function click() {
  tone(880, 0.08, "square", 0, 0.08);
}

/** Matnni ovoz chiqarib o‘qiydi. O‘zbek ovozi bo‘lmasa, brauzerdagi standart ovoz ishlatiladi. */
export function speak(text: string, rate = 0.85) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = rate;
  u.pitch = 1.1;
  const voices = synth.getVoices();
  const v = voices.find((x) => x.lang.toLowerCase().startsWith("uz")) ?? voices.find((x) => x.lang.toLowerCase().startsWith("tr")) ?? null;
  if (v) u.voice = v;
  u.lang = v?.lang ?? "uz-UZ";
  synth.speak(u);
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}

/** Massivni aralashtirish */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}
