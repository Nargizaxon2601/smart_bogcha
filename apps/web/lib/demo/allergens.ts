/*
 * Allergenlar ro‘yxati va menyuni tekshirish.
 * Kalitlar server bilan bir xil (apps/api/src/common/allergens.ts).
 * "words" — menyudagi taom nomida shu so‘z bilan boshlanadigan so‘z bo‘lsa, ogohlantiriladi.
 */
import type { Meal, WeekMenu, WeekDay, Child } from "./types";

export type Allergen = { key: string; label: string; pic: string; words: string[] };

export const ALLERGENS: Allergen[] = [
  { key: "sut", label: "Sut mahsulotlari", pic: "🥛", words: ["sut", "qatiq", "kefir", "tvorog", "sariyog", "pishloq", "smetana", "kakao", "muzqaymoq", "manniy"] },
  { key: "tuxum", label: "Tuxum", pic: "🥚", words: ["tuxum", "omlet", "zapekanka"] },
  { key: "bugdoy", label: "Bug‘doy (glyuten)", pic: "🌾", words: ["non", "vermishel", "manniy", "pechenye", "somsa", "makaron", "lag'mon", "chuchvara", "kotlet"] },
  { key: "yongoq", label: "Yong‘oq", pic: "🥜", words: ["yong'oq", "yeryong'oq", "bodom", "pista", "funduk"] },
  { key: "asal", label: "Asal", pic: "🍯", words: ["asal"] },
  { key: "baliq", label: "Baliq", pic: "🐟", words: ["baliq"] },
  { key: "olma", label: "Olma", pic: "🍎", words: ["olma"] },
  { key: "banan", label: "Banan", pic: "🍌", words: ["banan"] },
  { key: "nok", label: "Nok", pic: "🍐", words: ["nok"] },
  { key: "sitrus", label: "Sitrus mevalar", pic: "🍊", words: ["apelsin", "mandarin", "limon", "greypfrut"] },
  { key: "qulupnay", label: "Qulupnay", pic: "🍓", words: ["qulupnay"] },
  { key: "uzum", label: "Uzum va mayiz", pic: "🍇", words: ["uzum", "mayiz"] },
  { key: "pomidor", label: "Pomidor", pic: "🍅", words: ["pomidor", "achchiq-chuchuk", "ketchup"] },
  { key: "sabzi", label: "Sabzi", pic: "🥕", words: ["sabzi"] },
  { key: "shokolad", label: "Shokolad va kakao", pic: "🍫", words: ["shokolad", "kakao"] },
];

export const allergenByKey = (k: string) => ALLERGENS.find((a) => a.key === k);

const norm = (s: string) => s.toLowerCase().replace(/[‘’ʻʼ`]/g, "'");

/** Matndagi so‘zlar (apostrof va chiziqcha so‘z ichida qoladi) */
const words = (s: string) => norm(s).split(/[^a-z0-9'-]+/).filter(Boolean);

/** Bitta taom matnida qaysi allergenlar bor */
export function allergensIn(text: string, keys: string[]): Allergen[] {
  const ws = words(text);
  return keys
    .map(allergenByKey)
    .filter((a): a is Allergen => !!a)
    .filter((a) => a.words.some((w) => ws.some((x) => x.startsWith(norm(w)))));
}

export type MealConflict = { meal: keyof Meal; mealLabel: string; dish: string; allergens: Allergen[] };

const MEAL_LABEL: Record<keyof Meal, string> = { nonushta: "Nonushta", tushlik: "Tushlik", poldnik: "Poldnik" };

/** Bolaning shu kungi menyudagi xavfli taomlari */
export function childConflicts(child: Pick<Child, "allergies">, meal: Meal | undefined): MealConflict[] {
  const keys = child.allergies ?? [];
  if (!meal || !keys.length) return [];
  return (Object.keys(MEAL_LABEL) as (keyof Meal)[])
    .map((m) => ({ meal: m, mealLabel: MEAL_LABEL[m], dish: meal[m], allergens: allergensIn(meal[m], keys) }))
    .filter((c) => c.allergens.length > 0);
}

/** Bir kunlik menyu bo‘yicha guruh/bog‘cha bolalari uchun ogohlantirishlar */
export function dayConflicts(children: Child[], menu: WeekMenu, day: WeekDay) {
  return children
    .map((c) => ({ child: c, conflicts: childConflicts(c, menu[day]) }))
    .filter((x) => x.conflicts.length > 0);
}

export const hasAllergy = (c: Pick<Child, "allergies" | "allergyNote">) => (c.allergies?.length ?? 0) > 0 || !!c.allergyNote?.trim();
