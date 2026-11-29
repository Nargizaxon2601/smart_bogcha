export const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
export const WEEKDAYS_SHORT = ["Ya", "Du", "Se", "Cho", "Pa", "Ju", "Sha"];

const pad = (n: number) => String(n).padStart(2, "0");

export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayIso(): string {
  return isoDate(new Date());
}

export function parseIso(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Bugundan orqaga qarab N ta ish kuni (Du–Ju), eskidan yangiga. */
export function lastWorkdays(n: number, from = new Date()): string[] {
  const out: string[] = [];
  const d = new Date(from);
  while (out.length < n) {
    const wd = d.getDay();
    if (wd !== 0 && wd !== 6) out.unshift(isoDate(d));
    d.setDate(d.getDate() - 1);
  }
  return out;
}

export function monthKey(d = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

export function prevMonthKeys(n: number, from = new Date()): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(monthKey(new Date(from.getFullYear(), from.getMonth() - i, 1)));
  return out;
}

export function fmtDate(iso: string): string {
  const d = parseIso(iso);
  return `${d.getDate()}-${MONTHS[d.getMonth()]}`;
}

export function fmtMonth(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return `${MONTHS[m - 1][0].toUpperCase()}${MONTHS[m - 1].slice(1)} ${y}`;
}

export function fmtMonthShort(key: string): string {
  const m = Number(key.split("-")[1]);
  return MONTHS[m - 1].slice(0, 3);
}

export function weekdayShort(iso: string): string {
  return WEEKDAYS_SHORT[parseIso(iso).getDay()];
}

export function fmtMoney(n: number): string {
  return `${n.toLocaleString("ru-RU").replace(/,/g, " ")} so‘m`;
}

export function ageYears(birthIso: string, now = new Date()): number {
  const b = parseIso(birthIso);
  let a = now.getFullYear() - b.getFullYear();
  if (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) a--;
  return a;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function uid(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function addDays(iso: string, n: number): string {
  const d = parseIso(iso);
  d.setDate(d.getDate() + n);
  return isoDate(d);
}

/** Sana tushgan haftaning dushanbasi. */
export function mondayOf(iso: string): string {
  const d = parseIso(iso);
  const wd = d.getDay(); // 0 — yakshanba
  return addDays(iso, wd === 0 ? -6 : 1 - wd);
}

/** Dushanbadan jumagacha 5 ta sana. */
export function weekDays(mondayIso: string): string[] {
  return [0, 1, 2, 3, 4].map((i) => addDays(mondayIso, i));
}

export function fmtWeek(mondayIso: string): string {
  const a = parseIso(mondayIso);
  const b = parseIso(addDays(mondayIso, 4));
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()}–${b.getDate()}-${MONTHS[b.getMonth()]}`
    : `${a.getDate()}-${MONTHS[a.getMonth()]} — ${b.getDate()}-${MONTHS[b.getMonth()]}`;
}
