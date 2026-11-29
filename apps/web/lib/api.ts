"use client";

/*
 * Server (apps/api) bilan aloqa: sessiya (token) va so‘rovlar.
 * Server manzili: NEXT_PUBLIC_API_URL (standart — http://localhost:4000/api).
 */

// Internetda sayt va server bitta manzilda bo‘ladi ("/api"); kompyuterda server 4000-portda
export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? (process.env.NODE_ENV === "production" ? "/api" : "http://localhost:4000/api")
).replace(/\/$/, "");

export type ApiRole = "DIRECTOR" | "TEACHER" | "PARENT" | "KID";

export type SessionUser = {
  id: string;
  role: ApiRole;
  fullName: string;
  phone: string;
  kindergarten: { id: string; name: string };
  staffId: string | null;
  groups: { id: string; name: string }[];
  children: { id: string; firstName: string; lastName: string; groupId: string; hasKidPin?: boolean }[];
};

/** demo: true — server ishlatilmaydi, namuna ma'lumotlar brauzerda */
export type Session = { token: string; user: SessionUser; demo?: false } | { demo: true; role: ApiRole };

const KEY = "sb-session";

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function setSession(s: Session) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

export function clearSession() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

type Opts = { method?: string; body?: unknown; form?: FormData };

export async function api<T = unknown>(path: string, opts: Opts = {}): Promise<T> {
  const s = getSession();
  const headers: Record<string, string> = {};
  if (s && !s.demo) headers.Authorization = `Bearer ${s.token}`;
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: opts.method ?? (opts.body !== undefined || opts.form ? "POST" : "GET"),
      headers,
      body: opts.form ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
    });
  } catch {
    throw new ApiError(0, "Server bilan aloqa yo‘q. Server ishga tushirilganini tekshiring (npm run dev:api).");
  }

  // Kirish yo‘llarida (parol yoki rasm xato) sessiyani o‘chirmaymiz
  if (res.status === 401 && !path.startsWith("/auth/")) {
    clearSession();
    if (typeof window !== "undefined") window.location.href = "/kirish";
  }
  if (!res.ok) {
    let msg = `Xatolik (${res.status})`;
    try {
      const j = await res.json();
      msg = Array.isArray(j.message) ? j.message.join(", ") : j.message ?? msg;
    } catch {}
    throw new ApiError(res.status, msg);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

/** Himoyalangan rasm havolasi (token so‘rov parametri orqali) */
export function mediaUrl(path: string): string {
  if (!path.startsWith("/media/")) return path; // namuna rasmlari (/images/...)
  const s = getSession();
  const token = s && !s.demo ? s.token : "";
  return `${API_BASE}${path}?token=${encodeURIComponent(token)}`;
}

/** data:URL → Blob (rasm yuklash uchun) */
export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  return (await fetch(dataUrl)).blob();
}

export const HOME_OF: Record<ApiRole, string> = { DIRECTOR: "/direktor", TEACHER: "/tarbiyachi", PARENT: "/otaona", KID: "/bola" };

/* ---------- Bolalar kirishi: qurilma ruxsati (chiqishda o‘chmaydi) ---------- */
const DEVICE_KEY = "sb-kid-device";
export function getKidDevice(): string | null {
  try {
    return localStorage.getItem(DEVICE_KEY);
  } catch {
    return null;
  }
}
export function setKidDevice(token: string | null) {
  try {
    if (token) localStorage.setItem(DEVICE_KEY, token);
    else localStorage.removeItem(DEVICE_KEY);
  } catch {}
}
