"use client";

/*
 * Namuna ma'lumotlar ombori (store). Brauzerning localStorage'ida saqlanadi,
 * shuning uchun qo‘shgan bolangiz yoki yuborgan e'loningiz sahifa yangilanganda
 * ham qoladi. Backend tayyor bo‘lgach, shu funksiyalar API so‘rovlariga almashtiriladi.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Announcement, Assessment, Attendance, AttendanceStatus, Child, DailyReport, Group, MediaPost, Message, Payment, ScheduleItem, Sender, Staff, WeekDay, WeekMenu } from "./types";
import { buildSeed } from "./seed";
import { lastWorkdays, monthKey, todayIso, uid } from "./format";

const KEY = "sb-demo-v1";

export type DemoState = {
  groups: Group[];
  staff: Staff[];
  children: Child[];
  attendance: Attendance[];
  payments: Payment[];
  announcements: Announcement[];
  menu: WeekMenu;
  schedule: ScheduleItem[];
  reports: DailyReport[];
  assessments: Assessment[];
  media: MediaPost[];
  messages: Message[];
  /** Bola bo‘limida yig‘ilgan yulduzchalar: bola → bo‘lim → soni */
  kidStars: Record<string, Record<string, number>>;
  /** Kunlar bo‘yicha yulduzchalar: bola → YYYY-MM-DD → soni */
  kidDaily: Record<string, Record<string, number>>;
};

type Actions = {
  addChild: (c: Omit<Child, "id">) => void;
  removeChild: (id: string) => void;
  addGroup: (g: Omit<Group, "id">) => void;
  updateGroup: (id: string, patch: Partial<Group>) => void;
  addStaff: (s: Omit<Staff, "id">) => void;
  setAttendance: (childId: string, date: string, status: AttendanceStatus) => void;
  clearAttendance: (childId: string, date: string) => void;
  markPaid: (paymentId: string, method: NonNullable<Payment["method"]>) => void;
  addAnnouncement: (a: Omit<Announcement, "id" | "createdAt">) => void;
  removeAnnouncement: (id: string) => void;
  updateMenu: (day: WeekDay, meal: keyof WeekMenu[WeekDay], value: string) => void;
  updateSchedule: (items: ScheduleItem[]) => void;
  setCheckOut: (childId: string, date: string, time: string | undefined) => void;
  saveReport: (r: Omit<DailyReport, "updatedAt">) => void;
  addMedia: (m: Omit<MediaPost, "id" | "createdAt">) => void;
  removeMedia: (id: string) => void;
  sendMessage: (childId: string, from: Sender, text: string) => void;
  markRead: (childId: string, reader: Sender) => void;
  saveAssessment: (a: Assessment) => void;
  addStar: (childId: string, section: string, n?: number) => void;
  reset: () => void;
};

type Ctx = { state: DemoState; workday: string; currentMonth: string } & Actions;

const DemoContext = createContext<Ctx | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState | null>(null);

  useEffect(() => {
    let loaded: DemoState | null = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) loaded = JSON.parse(raw) as DemoState;
    } catch {}
    // Eski saqlangan ma'lumotda yangi bo‘limlar bo‘lmasa — namunadan to‘ldiramiz
    const seed = { ...buildSeed(), kidStars: {} as DemoState["kidStars"], kidDaily: {} as DemoState["kidDaily"] };
    setState(loaded ? { ...seed, ...loaded } : seed);
  }, []);

  useEffect(() => {
    if (!state) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const update = useCallback((fn: (s: DemoState) => DemoState) => setState((s) => (s ? fn(s) : s)), []);

  const actions: Actions = useMemo(
    () => ({
      addChild: (c) =>
        update((s) => {
          const child: Child = { ...c, id: uid("c") };
          const pay: Payment = { id: uid("p"), childId: child.id, month: monthKey(), amount: child.monthlyFee, paidAt: null, method: null };
          return { ...s, children: [...s.children, child], payments: [...s.payments, pay] };
        }),
      removeChild: (id) =>
        update((s) => ({
          ...s,
          children: s.children.filter((c) => c.id !== id),
          attendance: s.attendance.filter((a) => a.childId !== id),
          payments: s.payments.filter((p) => p.childId !== id),
        })),
      addGroup: (g) => update((s) => ({ ...s, groups: [...s.groups, { ...g, id: uid("g") }] })),
      updateGroup: (id, patch) => update((s) => ({ ...s, groups: s.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)) })),
      addStaff: (st) => update((s) => ({ ...s, staff: [...s.staff, { ...st, id: uid("s") }] })),
      setAttendance: (childId, date, status) =>
        update((s) => {
          const now = new Date();
          const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
          const rest = s.attendance.filter((a) => !(a.childId === childId && a.date === date));
          const prev = s.attendance.find((a) => a.childId === childId && a.date === date);
          const rec: Attendance = { childId, date, status, ...(status === "keldi" ? { checkIn: prev?.checkIn ?? time, checkOut: prev?.checkOut } : {}) };
          return { ...s, attendance: [...rest, rec] };
        }),
      clearAttendance: (childId, date) =>
        update((s) => ({ ...s, attendance: s.attendance.filter((a) => !(a.childId === childId && a.date === date)) })),
      markPaid: (paymentId, method) =>
        update((s) => ({
          ...s,
          payments: s.payments.map((p) => (p.id === paymentId ? { ...p, paidAt: new Date().toISOString().slice(0, 10), method } : p)),
        })),
      addAnnouncement: (a) =>
        update((s) => ({ ...s, announcements: [{ ...a, id: uid("a"), createdAt: new Date().toISOString() }, ...s.announcements] })),
      removeAnnouncement: (id) => update((s) => ({ ...s, announcements: s.announcements.filter((a) => a.id !== id) })),
      updateMenu: (day, meal, value) => update((s) => ({ ...s, menu: { ...s.menu, [day]: { ...s.menu[day], [meal]: value } } })),
      updateSchedule: (items) => update((s) => ({ ...s, schedule: items })),
      setCheckOut: (childId, date, time) =>
        update((s) => ({ ...s, attendance: s.attendance.map((a) => (a.childId === childId && a.date === date ? { ...a, checkOut: time } : a)) })),
      saveReport: (rep) =>
        update((s) => ({
          ...s,
          reports: [...s.reports.filter((x) => !(x.childId === rep.childId && x.date === rep.date)), { ...rep, updatedAt: new Date().toISOString() }],
        })),
      addMedia: (m) => update((s) => ({ ...s, media: [{ ...m, id: uid("m"), createdAt: new Date().toISOString() }, ...s.media] })),
      removeMedia: (id) => update((s) => ({ ...s, media: s.media.filter((m) => m.id !== id) })),
      sendMessage: (childId, from, text) =>
        update((s) => ({ ...s, messages: [...s.messages, { id: uid("msg"), childId, from, text, at: new Date().toISOString(), read: false }] })),
      markRead: (childId, reader) =>
        update((s) => ({ ...s, messages: s.messages.map((m) => (m.childId === childId && m.from !== reader && !m.read ? { ...m, read: true } : m)) })),
      saveAssessment: (a) =>
        update((s) => ({ ...s, assessments: [...s.assessments.filter((x) => !(x.childId === a.childId && x.month === a.month)), a] })),
      addStar: (childId, section, n = 1) =>
        update((s) => {
          const mine = s.kidStars?.[childId] ?? {};
          const day = todayIso();
          const daily = s.kidDaily?.[childId] ?? {};
          return {
            ...s,
            kidStars: { ...s.kidStars, [childId]: { ...mine, [section]: (mine[section] ?? 0) + n } },
            kidDaily: { ...s.kidDaily, [childId]: { ...daily, [day]: (daily[day] ?? 0) + n } },
          };
        }),
      reset: () => setState({ ...buildSeed(), kidStars: {}, kidDaily: {} }),
    }),
    [update]
  );

  if (!state) {
    return (
      <div className="cab-loading" role="status">
        <span className="cab-spinner" aria-hidden="true" />
        Yuklanmoqda…
      </div>
    );
  }

  const value: Ctx = { state, workday: lastWorkdays(1)[0], currentMonth: monthKey(), ...actions };
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}

/* ---------- Hisob-kitob yordamchilari ---------- */

export function attendanceOn(state: DemoState, date: string) {
  const map = new Map<string, Attendance>();
  for (const a of state.attendance) if (a.date === date) map.set(a.childId, a);
  return map;
}

export function groupName(state: DemoState, id: string | null) {
  return state.groups.find((g) => g.id === id)?.name ?? "—";
}

export function childName(state: DemoState, id: string) {
  const c = state.children.find((x) => x.id === id);
  return c ? `${c.firstName} ${c.lastName}` : "—";
}

export function staffName(state: DemoState, id: string | null) {
  return state.staff.find((s) => s.id === id)?.fullName ?? "Biriktirilmagan";
}
