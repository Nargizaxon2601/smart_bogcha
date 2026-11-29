import type { LessonRating, MealAmount, Mood, SkillKey } from "./types";

export const LESSONS = ["Nutq o‘stirish", "Matematika", "Rasm chizish", "Musiqa", "Jismoniy tarbiya", "Atrof-olam", "Loydan yasash", "Ertak tinglash", "Ingliz tili"];

export const MEAL_LABELS: Record<MealAmount, string> = {
  hammasi: "Hammasini yedi",
  yarmi: "Yarmini yedi",
  oz: "Oz yedi",
  yemadi: "Yemadi",
};
export const MEAL_ORDER: MealAmount[] = ["hammasi", "yarmi", "oz", "yemadi"];

export const MOOD_LABELS: Record<Mood, { label: string; color: string }> = {
  "a'lo": { label: "Juda quvnoq", color: "#1FB97A" },
  yaxshi: { label: "Yaxshi", color: "#2F6BFF" },
  "o'rtacha": { label: "O‘rtacha", color: "#FF8A2B" },
  xafa: { label: "Xafa", color: "#E0469C" },
};
export const MOOD_ORDER: Mood[] = ["a'lo", "yaxshi", "o'rtacha", "xafa"];

export const RATING_LABELS: Record<LessonRating, string> = { 1: "Qiynaldi", 2: "Yaxshi", 3: "A’lo" };

export const SKILLS: { key: SkillKey; label: string; color: string }[] = [
  { key: "nutq", label: "Nutq", color: "#2F6BFF" },
  { key: "motorika", label: "Motorika", color: "#1FB97A" },
  { key: "ijtimoiy", label: "Ijtimoiy ko‘nikma", color: "#E0469C" },
  { key: "bilish", label: "Bilish va mantiq", color: "#7B3FF2" },
  { key: "ijodkorlik", label: "Ijodkorlik", color: "#FF8A2B" },
];

export function fmtSleep(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h} soat${m ? ` ${m} daq` : ""}` : `${m} daq`;
}
