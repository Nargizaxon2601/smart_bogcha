import type { Mood } from "@/lib/demo/types";
import { MOOD_LABELS } from "@/lib/demo/labels";

const MOUTH: Record<Mood, string> = {
  "a'lo": "M7.5 13.5c1.5 3 7.5 3 9 0",
  yaxshi: "M8.5 14.5c1.3 1.5 5.7 1.5 7 0",
  "o'rtacha": "M8.5 15h7",
  xafa: "M8.5 16c1.3-1.8 5.7-1.8 7 0",
};

/** Kayfiyat yuzchasi (emoji o‘rniga, har qanday qurilmada bir xil ko‘rinadi). */
export function MoodFace({ mood, size = 28 }: { mood: Mood; size?: number }) {
  const { color, label } = MOOD_LABELS[mood];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={label}>
      <circle cx="12" cy="12" r="11" fill={color} />
      <circle cx="8.8" cy="9.5" r="1.4" fill="#fff" />
      <circle cx="15.2" cy="9.5" r="1.4" fill="#fff" />
      <path d={MOUTH[mood]} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
