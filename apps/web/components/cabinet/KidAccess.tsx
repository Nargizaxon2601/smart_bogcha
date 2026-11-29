"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, getKidDevice, getSession, setKidDevice, setSession } from "@/lib/api";
import { PIN_LENGTH, PIN_PICS, pinToString } from "@/lib/kid/pictures";
import { Card } from "./ui";
import { Icon } from "./icons";
import type { Child } from "@/lib/demo/types";

/**
 * Ota-ona uchun: farzandga rasmli parol o‘rnatish va shu qurilmada
 * bolalar kirishini yoqish/o‘chirish.
 */
export function KidAccess({ child, allChildIds, demo }: { child: Child; allChildIds: string[]; demo: boolean }) {
  const [pin, setPin] = useState<number[]>([]);
  const [hasPin, setHasPin] = useState(false);
  const [device, setDevice] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setDevice(getKidDevice());
    const s = getSession();
    if (s && !s.demo) setHasPin(!!s.user.children.find((c) => c.id === child.id)?.hasKidPin);
  }, [child.id]);

  if (demo) {
    return (
      <Card title="Bolalar uchun kirish">
        <p className="cab-muted">Rasmli parol va bolalar kirishi server bilan ishlaganda yoqiladi (namuna rejimida mavjud emas).</p>
      </Card>
    );
  }

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      await fn();
      setMsg(ok);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const savePin = () =>
    run(async () => {
      await api(`/auth/kid-pin/${child.id}`, { method: "PUT", body: { pin: pinToString(pin) } });
      setHasPin(true);
      setPin([]);
      // Sessiyadagi belgini ham yangilaymiz
      const s = getSession();
      if (s && !s.demo) setSession({ ...s, user: { ...s.user, children: s.user.children.map((c) => (c.id === child.id ? { ...c, hasKidPin: true } : c)) } });
    }, `${child.firstName} uchun rasmli parol saqlandi. Uni farzandingizga o‘rgating.`);

  const enable = () =>
    run(async () => {
      const res = await api<{ device: string }>("/auth/kid-device", { body: { childIds: allChildIds } });
      setKidDevice(res.device);
      setDevice(res.device);
    }, "Shu qurilmada bolalar kirishi yoqildi.");

  const disable = () => {
    setKidDevice(null);
    setDevice(null);
    setMsg("Shu qurilmada bolalar kirishi o‘chirildi.");
  };

  return (
    <Card title="Bolalar uchun kirish" className="cab-span-3">
      <div className="kidacc">
        <div className="kidacc__col">
          <p className="kidacc__step"><b>1.</b> {child.firstName} uchun <b>rasmli parol</b> — {PIN_LENGTH} ta rasmni ketma-ket tanlang:</p>
          <div className="kidacc__chosen" aria-live="polite">
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <span key={i}>{pin[i] !== undefined ? PIN_PICS[pin[i]].pic : i + 1}</span>
            ))}
          </div>
          <div className="kidacc__grid" role="group" aria-label="Rasmlar">
            {PIN_PICS.map((p, i) => (
              <button key={p.name} type="button" className="kidacc__pic" disabled={pin.length >= PIN_LENGTH} onClick={() => setPin((x) => [...x, i])} aria-label={p.name}>
                {p.pic}
              </button>
            ))}
          </div>
          <div className="cab-confirm">
            <button type="button" className="btn btn--primary" disabled={pin.length !== PIN_LENGTH || busy} onClick={savePin}>
              <Icon name="check" size={18} /> Saqlash
            </button>
            {pin.length > 0 && <button type="button" className="cab-btn-sm" onClick={() => setPin([])}>Tozalash</button>}
            <span className={hasPin ? "cab-ok" : "cab-muted"}>{hasPin ? "✓ Rasmli parol o‘rnatilgan" : "Hali o‘rnatilmagan"}</span>
          </div>
        </div>

        <div className="kidacc__col">
          <p className="kidacc__step"><b>2.</b> Bola o‘ynaydigan telefon yoki planshetda kirishni yoqing:</p>
          {device ? (
            <>
              <p className="cab-ok"><Icon name="check" size={18} /> Bu qurilmada yoqilgan</p>
              <div className="cab-confirm">
                <Link href="/bola-kirish" className="btn btn--primary">Bolalar kirishini ochish</Link>
                <button type="button" className="cab-btn-sm" onClick={disable}>O‘chirish</button>
              </div>
            </>
          ) : (
            <button type="button" className="btn btn--primary" onClick={enable} disabled={busy}>Shu qurilmada bolalar kirishini yoqish</button>
          )}
          <p className="cab-muted kidacc__note">
            Bola faqat o‘yinlar va yulduzchalarga kira oladi — xabarlar, to‘lovlar va ota-ona kabineti unga yopiq. Ruxsat 1 yil amal qiladi; 5 marta xato kiritilsa, kirish 10 daqiqaga bloklanadi.
          </p>
        </div>
      </div>
      {msg && <p className="cab-ok cab-mt" role="status">{msg}</p>}
      {err && <p className="login__error cab-mt" role="alert">{err}</p>}
    </Card>
  );
}
