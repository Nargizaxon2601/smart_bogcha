"use client";

/*
 * Namuna ma'lumotlar ombori (store). Brauzerning localStorage'ida saqlanadi,
 * shuning uchun qo‘shgan bolangiz yoki yuborgan e'loningiz sahifa yangilanganda
 * ham qoladi. Backend tayyor bo‘lgach, shu funksiyalar API so‘rovlariga almashtiriladi.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Announcement, Attendance, AttendanceStatus, Child, Group, Payment, ScheduleItem, Staff, WeekDay, WeekMenu } from "./types";
import { buildSeed } from "./seed";
import { lastWorkdays, monthKey, uid } from "./format";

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
};

type Actions = {
  addChild: (c: Omit<Child, "id">) => void;
  removeChild: (id: string) => void;
  addGroup: (g: Omit<Group, "id">) => void;
  updateGroup: (id: string, patch: Partial<Group>) => void;
  addStaff: (s: Omit<Staff, "id">) => void;
  setAttendance: (childId: string, date: string, status: AttendanceStatus) => void;
  markPaid: (paymentId: string, method: NonNullable<Payment["method"]>) => void;
  addAnnouncement: (a: Omit<Announcement, "id" | "createdAt">) => void;
  removeAnnouncement: (id: string) => void;
  updateMenu: (day: WeekDay, meal: keyof WeekMenu[WeekDay], value: string) => void;
  updateSchedule: (items: ScheduleItem[]) => void;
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
    setState(loaded ?? buildSeed());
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
      reset: () => setState(buildSeed()),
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

export function staffName(state: DemoState, id: string | null) {
  return state.staff.find((s) => s.id === id)?.fullName ?? "Biriktirilmagan";
}
