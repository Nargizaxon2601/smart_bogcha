"use client";

/*
 * Ma'lumotlar ombori (store). Ikki rejimda ishlaydi:
 *  • API rejimi — foydalanuvchi tizimga kirgan: ma'lumotlar serverdan (apps/api) olinadi,
 *    har bir amal serverga yuboriladi. Ekran darhol yangilanadi, server rad etsa — qaytariladi.
 *  • Namuna rejimi — server ishlatilmaydi, ma'lumotlar brauzerda (dars va namoyish uchun).
 * Sahifalar ikkala rejimda ham bir xil useDemo() dan foydalanadi.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Announcement, Assessment, Attendance, AttendanceStatus, Child, DailyReport, Group, MediaPost, Message, Payment, Review, ScheduleItem, Sender, Staff, WeekDay, WeekMenu } from "./types";
import { buildSeed } from "./seed";
import { addDays, lastWorkdays, monthKey, todayIso, uid } from "./format";
import { api, clearSession, dataUrlToBlob, getSession, HOME_OF, mediaUrl, type ApiRole, type Session } from "../api";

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
  /** Ota-onalarning tarbiyachilarga bahosi */
  reviews: Review[];
  /** Bola bo‘limida yig‘ilgan yulduzchalar: bola → bo‘lim → soni */
  kidStars: Record<string, Record<string, number>>;
  /** Kunlar bo‘yicha yulduzchalar: bola → YYYY-MM-DD → soni */
  kidDaily: Record<string, Record<string, number>>;
};

type Actions = {
  addChild: (c: Omit<Child, "id">, extra?: { parentPassword?: string }) => void;
  removeChild: (id: string) => void;
  addGroup: (g: Omit<Group, "id">) => void;
  updateGroup: (id: string, patch: Partial<Group>) => void;
  addStaff: (s: Omit<Staff, "id">, extra?: { password?: string }) => void;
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
  setAllergies: (childId: string, allergies: string[], note: string) => void;
  saveReview: (r: { teacherId: string; childId: string; rating: number; comment: string }) => void;
  reset: () => void;
  reload: () => void;
  logout: () => void;
};

type Ctx = { state: DemoState; workday: string; currentMonth: string; mode: "api" | "demo"; session: Session } & Actions;

const DemoContext = createContext<Ctx | null>(null);

const DAY_NO: Record<WeekDay, number> = { Dushanba: 1, Seshanba: 2, Chorshanba: 3, Payshanba: 4, Juma: 5 };

/* ---------- Serverdan barcha kerakli ma'lumotlarni yuklash ---------- */
async function loadFromApi(role: ApiRole): Promise<DemoState> {
  // Bola faqat o‘z profili va yulduzchalarini oladi
  if (role === "KID") {
    const [groups, children] = await Promise.all([api<Group[]>("/groups"), api<Child[]>("/children")]);
    const kidStars: DemoState["kidStars"] = {};
    const kidDaily: DemoState["kidDaily"] = {};
    for (const c of children) {
      const st = await api<{ bySection: Record<string, number>; byDay: Record<string, number> }>(`/kid/${c.id}/stars`);
      kidStars[c.id] = st.bySection;
      kidDaily[c.id] = st.byDay;
    }
    const emptyDay = { nonushta: "", tushlik: "", poldnik: "" };
    return {
      groups, children, staff: [], attendance: [], reviews: [], reports: [], assessments: [], announcements: [], schedule: [], messages: [], media: [], payments: [],
      menu: { Dushanba: emptyDay, Seshanba: emptyDay, Chorshanba: emptyDay, Payshanba: emptyDay, Juma: emptyDay },
      kidStars, kidDaily,
    };
  }
  const from = addDays(todayIso(), -120);
  const [groups, staff, children, attendance, reports, assessments, announcements, menu, schedule, messages, media, payments] = await Promise.all([
    api<Group[]>("/groups"),
    api<Staff[]>("/staff"),
    api<Child[]>("/children"),
    api<Attendance[]>(`/attendance?from=${from}`),
    api<DailyReport[]>(`/reports?from=${from}`),
    api<Assessment[]>("/assessments"),
    api<Announcement[]>("/announcements"),
    api<WeekMenu>("/menu"),
    api<ScheduleItem[]>("/schedule"),
    api<Message[]>("/messages"),
    api<MediaPost[]>("/media"),
    role === "TEACHER" ? Promise.resolve([] as Payment[]) : api<Payment[]>("/payments"),
  ]);
  const reviews = await api<Review[]>("/reviews");

  const kidStars: DemoState["kidStars"] = {};
  const kidDaily: DemoState["kidDaily"] = {};
  if (role === "PARENT") {
    await Promise.all(
      children.map(async (c) => {
        const s = await api<{ bySection: Record<string, number>; byDay: Record<string, number> }>(`/kid/${c.id}/stars`);
        kidStars[c.id] = s.bySection;
        kidDaily[c.id] = s.byDay;
      }),
    );
  }

  // Menyuda biror kun bo‘lmasa, bo‘sh qiymat bilan to‘ldiramiz
  const fullMenu = { ...menu } as WeekMenu;
  (Object.keys(DAY_NO) as WeekDay[]).forEach((d) => {
    if (!fullMenu[d]) fullMenu[d] = { nonushta: "", tushlik: "", poldnik: "" };
  });

  return {
    groups,
    staff,
    children,
    attendance,
    reports,
    assessments,
    announcements,
    menu: fullMenu,
    schedule,
    messages,
    media: media.map((m) => ({ ...m, images: m.images.map(mediaUrl) })),
    payments,
    reviews,
    kidStars,
    kidDaily,
  };
}

export function DemoProvider({ children, role }: { children: ReactNode; role: ApiRole | ApiRole[] }) {
  const roleKey = (Array.isArray(role) ? role : [role]).join(",");
  const router = useRouter();
  const [state, setState] = useState<DemoState | null>(null);
  const [session, setSess] = useState<Session | null>(null);
  const [error, setError] = useState("");
  const [fatal, setFatal] = useState("");
  const mode: "api" | "demo" = session && !session.demo ? "api" : "demo";
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const reload = useCallback(async () => {
    const s = getSession();
    if (!s || s.demo) return;
    try {
      setState(await loadFromApi(s.user.role));
      setFatal("");
    } catch (e) {
      setFatal((e as Error).message);
    }
  }, []);

  /* Sessiyani tekshirish va ma'lumotlarni yuklash */
  useEffect(() => {
    const s = getSession();
    const main = roleKey.split(",")[0] as ApiRole;
    if (!s) {
      router.replace(roleKey.includes("KID") ? "/bola-kirish" : `/kirish?rol=${main === "DIRECTOR" ? "direktor" : main === "TEACHER" ? "tarbiyachi" : "otaona"}`);
      return;
    }
    setSess(s);
    if (s.demo) {
      let loaded: DemoState | null = null;
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) loaded = JSON.parse(raw) as DemoState;
      } catch {}
      const seed: DemoState = { ...buildSeed(), kidStars: {}, kidDaily: {} };
      setState(loaded ? { ...seed, ...loaded } : seed);
      return;
    }
    if (!roleKey.split(",").includes(s.user.role)) {
      router.replace(HOME_OF[s.user.role]);
      return;
    }
    void reload();
    // Boshqalar kiritgan o‘zgarishlarni (masalan, yangi xabarlar) olish uchun har daqiqada yangilaymiz
    const t = setInterval(() => void reload(), 60_000);
    return () => clearInterval(t);
  }, [roleKey, router, reload]);

  /* Namuna rejimida brauzerda saqlash */
  useEffect(() => {
    if (!state || mode !== "demo") return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state, mode]);

  const update = useCallback((fn: (s: DemoState) => DemoState) => setState((s) => (s ? fn(s) : s)), []);

  /** Ekranni darhol yangilaymiz va serverga yuboramiz; xato bo‘lsa — xabar va qayta yuklash */
  const sync = useCallback(
    (local: (s: DemoState) => DemoState, remote: () => Promise<unknown>, reloadAfter = false) => {
      update(local);
      if (modeRef.current !== "api") return;
      remote()
        .then(() => {
          if (reloadAfter) void reload();
        })
        .catch((e: Error) => {
          setError(e.message);
          void reload();
        });
    },
    [update, reload],
  );

  const actions: Actions = useMemo(
    () => ({
      addChild: (c, extra) =>
        sync(
          (s) => {
            const child: Child = { ...c, id: uid("c") };
            const pay: Payment = { id: uid("p"), childId: child.id, month: monthKey(), amount: child.monthlyFee, paidAt: null, method: null };
            return { ...s, children: [...s.children, child], payments: [...s.payments, pay] };
          },
          () => api("/children", { body: { ...c, enrolledAt: undefined, parentPassword: extra?.parentPassword } }),
          true,
        ),
      removeChild: (id) =>
        sync(
          (s) => ({
            ...s,
            children: s.children.filter((c) => c.id !== id),
            attendance: s.attendance.filter((a) => a.childId !== id),
            payments: s.payments.filter((p) => p.childId !== id),
          }),
          () => api(`/children/${id}`, { method: "DELETE" }),
        ),
      addGroup: (g) => sync((s) => ({ ...s, groups: [...s.groups, { ...g, id: uid("g") }] }), () => api("/groups", { body: g }), true),
      updateGroup: (id, patch) =>
        sync((s) => ({ ...s, groups: s.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)) }), () => api(`/groups/${id}`, { method: "PATCH", body: patch })),
      addStaff: (st, extra) =>
        sync(
          (s) => ({ ...s, staff: [...s.staff, { ...st, id: uid("s") }] }),
          () => api("/staff", { body: { fullName: st.fullName, position: st.position, phone: st.phone, groupId: st.groupId, password: extra?.password || undefined } }),
          true,
        ),
      setAttendance: (childId, date, status) =>
        sync(
          (s) => {
            const now = new Date();
            const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
            const rest = s.attendance.filter((a) => !(a.childId === childId && a.date === date));
            const prev = s.attendance.find((a) => a.childId === childId && a.date === date);
            const rec: Attendance = { childId, date, status, ...(status === "keldi" ? { checkIn: prev?.checkIn ?? time, checkOut: prev?.checkOut } : {}) };
            return { ...s, attendance: [...rest, rec] };
          },
          () => api("/attendance", { method: "PUT", body: { childId, date, status } }),
        ),
      clearAttendance: (childId, date) =>
        sync(
          (s) => ({ ...s, attendance: s.attendance.filter((a) => !(a.childId === childId && a.date === date)) }),
          () => api(`/attendance/${childId}/${date}`, { method: "DELETE" }),
        ),
      markPaid: (paymentId, method) =>
        sync(
          (s) => ({ ...s, payments: s.payments.map((p) => (p.id === paymentId ? { ...p, paidAt: todayIso(), method } : p)) }),
          () => api(`/payments/${paymentId}/pay`, { body: { method } }),
        ),
      addAnnouncement: (a) =>
        sync(
          (s) => ({ ...s, announcements: [{ ...a, id: uid("a"), createdAt: new Date().toISOString() }, ...s.announcements] }),
          () => api("/announcements", { body: { title: a.title, text: a.text, groupId: a.audience === "hammaga" ? null : a.audience } }),
          true,
        ),
      removeAnnouncement: (id) =>
        sync((s) => ({ ...s, announcements: s.announcements.filter((a) => a.id !== id) }), () => api(`/announcements/${id}`, { method: "DELETE" })),
      updateMenu: (day, meal, value) =>
        sync(
          (s) => ({ ...s, menu: { ...s.menu, [day]: { ...s.menu[day], [meal]: value } } }),
          () => {
            const cur = state?.menu[day] ?? { nonushta: "", tushlik: "", poldnik: "" };
            return api(`/menu/${DAY_NO[day]}`, { method: "PUT", body: { ...cur, [meal]: value } });
          },
        ),
      updateSchedule: (items) =>
        sync((s) => ({ ...s, schedule: items }), () => api("/schedule", { method: "PUT", body: { items: items.map(({ time, activity }) => ({ time, activity })) } }), true),
      setCheckOut: (childId, date, time) =>
        sync(
          (s) => ({ ...s, attendance: s.attendance.map((a) => (a.childId === childId && a.date === date ? { ...a, checkOut: time } : a)) }),
          () => api("/attendance/checkout", { method: "PATCH", body: { childId, date, time: time ?? null } }),
        ),
      saveReport: (rep) =>
        sync(
          (s) => ({
            ...s,
            reports: [...s.reports.filter((x) => !(x.childId === rep.childId && x.date === rep.date)), { ...rep, updatedAt: new Date().toISOString() }],
          }),
          () => api("/reports", { method: "PUT", body: rep }),
        ),
      addMedia: (m) =>
        sync(
          (s) => ({ ...s, media: [{ ...m, id: uid("m"), createdAt: new Date().toISOString() }, ...s.media] }),
          async () => {
            const form = new FormData();
            form.append("groupId", m.groupId);
            form.append("caption", m.caption);
            form.append("childIds", JSON.stringify(m.childIds));
            for (const [i, img] of m.images.entries()) form.append("files", await dataUrlToBlob(img), `rasm-${i + 1}.jpg`);
            return api("/media", { form });
          },
          true,
        ),
      removeMedia: (id) => sync((s) => ({ ...s, media: s.media.filter((m) => m.id !== id) }), () => api(`/media/${id}`, { method: "DELETE" })),
      sendMessage: (childId, from, text) =>
        sync(
          (s) => ({ ...s, messages: [...s.messages, { id: uid("msg"), childId, from, text, at: new Date().toISOString(), read: false }] }),
          () => api("/messages", { body: { childId, text } }),
        ),
      markRead: (childId, reader) =>
        sync(
          (s) => ({ ...s, messages: s.messages.map((m) => (m.childId === childId && m.from !== reader && !m.read ? { ...m, read: true } : m)) }),
          () => api("/messages/read", { body: { childId } }),
        ),
      saveAssessment: (a) =>
        sync(
          (s) => ({ ...s, assessments: [...s.assessments.filter((x) => !(x.childId === a.childId && x.month === a.month)), a] }),
          () => api("/assessments", { method: "PUT", body: a }),
        ),
      addStar: (childId, section, n = 1) =>
        sync(
          (s) => {
            const mine = s.kidStars?.[childId] ?? {};
            const day = todayIso();
            const daily = s.kidDaily?.[childId] ?? {};
            return {
              ...s,
              kidStars: { ...s.kidStars, [childId]: { ...mine, [section]: (mine[section] ?? 0) + n } },
              kidDaily: { ...s.kidDaily, [childId]: { ...daily, [day]: (daily[day] ?? 0) + n } },
            };
          },
          () => api(`/kid/${childId}/stars`, { body: { section } }),
        ),
      setAllergies: (childId, allergies, note) =>
        sync(
          (s) => ({ ...s, children: s.children.map((c) => (c.id === childId ? { ...c, allergies, allergyNote: note } : c)) }),
          () => api(`/children/${childId}/allergies`, { method: "PATCH", body: { allergies, allergyNote: note } }),
        ),
      saveReview: (r) =>
        sync(
          (s) => {
            const now = new Date().toISOString();
            const prev = s.reviews.find((x) => x.teacherId === r.teacherId && x.mine);
            const rest = s.reviews.filter((x) => x !== prev);
            return { ...s, reviews: [{ id: prev?.id ?? uid("r"), ...r, createdAt: prev?.createdAt ?? now, updatedAt: now, mine: true }, ...rest] };
          },
          () => api("/reviews", { method: "PUT", body: r }),
        ),
      reset: () => {
        if (modeRef.current === "demo") setState({ ...buildSeed(), kidStars: {}, kidDaily: {} });
        else void reload();
      },
      reload: () => void reload(),
      logout: () => {
        const cur = getSession();
        const kid = !!cur && !cur.demo && cur.user.role === "KID";
        clearSession();
        router.replace(kid ? "/bola-kirish" : "/kirish");
      },
    }),
    // state.menu kerak bo‘ladi updateMenu uchun
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sync, reload, router, state?.menu],
  );

  if (fatal && !state) {
    return (
      <div className="cab-loading cab-loading--error" role="alert">
        <b>Ma’lumotlarni yuklab bo‘lmadi</b>
        <span>{fatal}</span>
        <span className="cab-loading__row">
          <button type="button" className="btn btn--primary" onClick={() => void reload()}>Qayta urinish</button>
          <button type="button" className="btn btn--ghost" onClick={() => { clearSession(); router.replace("/kirish"); }}>Chiqish</button>
        </span>
      </div>
    );
  }

  if (!state || !session) {
    return (
      <div className="cab-loading" role="status">
        <span className="cab-spinner" aria-hidden="true" />
        Yuklanmoqda…
      </div>
    );
  }

  const value: Ctx = { state, workday: lastWorkdays(1)[0], currentMonth: monthKey(), mode, session, ...actions };
  return (
    <DemoContext.Provider value={value}>
      {children}
      {error && (
        <div className="cab-toast" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Yopish">×</button>
        </div>
      )}
    </DemoContext.Provider>
  );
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
