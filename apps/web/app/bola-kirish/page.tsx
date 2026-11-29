"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, getKidDevice, setKidDevice, setSession, type SessionUser } from "@/lib/api";
import { PIN_LENGTH, PIN_PICS, pinToString } from "@/lib/kid/pictures";
import { speak, success, oops, click } from "@/lib/kid/sound";
import { Mascot } from "@/components/kid/Mascot";
import "../kid.css";

type Profile = { id: string; firstName: string; gender: string; color: string; hasPin: boolean };

/**
 * Bolalar kirishi: ota-ona ruxsat bergan qurilmada bola o‘z rasmini bosadi
 * va 3 ta rasmdan iborat parolni teradi.
 */
export default function KidLogin() {
  const router = useRouter();
  const [device, setDevice] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [error, setError] = useState("");
  const [kid, setKid] = useState<Profile | null>(null);
  const [pin, setPin] = useState<number[]>([]);
  const [shake, setShake] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const d = getKidDevice();
    setDevice(d);
    setReady(true);
    if (!d) return;
    api<Profile[]>(`/auth/kid-profiles?device=${encodeURIComponent(d)}`)
      .then((list) => {
        setProfiles(list);
        if (list.length === 1) setKid(list[0]);
      })
      .catch((e: Error) => {
        setError(e.message);
        if (/eskirgan/.test(e.message)) setKidDevice(null);
      });
  }, []);

  useEffect(() => {
    if (kid) speak(`Salom, ${kid.firstName}! Rasmlaringni tanla.`);
  }, [kid]);

  const tap = async (i: number) => {
    if (busy || !kid || !device) return;
    click();
    const next = [...pin, i];
    setPin(next);
    if (next.length < PIN_LENGTH) return;
    setBusy(true);
    try {
      const res = await api<{ token: string; user: SessionUser }>("/auth/kid-login", { body: { device, childId: kid.id, pin: pinToString(next) } });
      setSession({ token: res.token, user: res.user });
      success();
      router.push("/bola");
    } catch (e) {
      oops();
      setShake(true);
      setError((e as Error).message);
      setTimeout(() => {
        setShake(false);
        setPin([]);
        setBusy(false);
      }, 600);
    }
  };

  if (!ready) return null;

  return (
    <div className="kid kid-login">
      <header className="kid-top">
        <Link href="/" className="kid-btn kid-btn--ghost" aria-label="Bosh sahifaga">⌂</Link>
        <p className="kid-top__title">Bolalar olami</p>
      </header>

      <main className="kid-page">
        {!device ? (
          <div className="kid-login__box">
            <Mascot say="Salom! Bu yerga kirish uchun avval ota-onang ruxsat berishi kerak." mood="wave" size={110} />
            <ol className="kid-login__steps">
              <li>Ota-ona o‘z telefon raqami va paroli bilan kiradi.</li>
              <li><b>“Farzandim”</b> sahifasida bolaga <b>rasmli parol</b> tanlaydi.</li>
              <li><b>“Shu qurilmada bolalar kirishini yoqish”</b> tugmasini bosadi.</li>
            </ol>
            <Link href="/kirish?rol=otaona" className="kid-btn kid-btn--play kid-btn--wide">Ota-ona sifatida kirish</Link>
          </div>
        ) : !kid ? (
          <>
            <Mascot say="Sen kimsan? O‘z rasmingni bos!" mood="wave" size={110} />
            {error && <p className="kid-login__err" role="alert">{error}</p>}
            <div className="kid-login__kids">
              {profiles.map((p) => (
                <button key={p.id} type="button" className="kid-login__kid" style={{ ["--k" as string]: p.color } as React.CSSProperties} onClick={() => { setError(""); setPin([]); setKid(p); }} disabled={!p.hasPin}>
                  <span className="kid-login__face" aria-hidden="true">{p.gender === "qiz" ? "👧" : "👦"}</span>
                  <b>{p.firstName}</b>
                  {!p.hasPin && <small>Rasmli parol o‘rnatilmagan</small>}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="kid-login__who">
              {profiles.length > 1 && <button type="button" className="kid-btn" onClick={() => { setKid(null); setPin([]); setError(""); }} aria-label="Boshqa bola">‹</button>}
              <span className="kid-login__face" aria-hidden="true">{kid.gender === "qiz" ? "👧" : "👦"}</span>
              <b>{kid.firstName}</b>
            </div>
            <div className={`kid-login__dots ${shake ? "kid-login__dots--shake" : ""}`} aria-label={`${pin.length} / ${PIN_LENGTH} rasm tanlandi`}>
              {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                <span key={i} className={i < pin.length ? "on" : ""}>{i < pin.length ? PIN_PICS[pin[i]].pic : ""}</span>
              ))}
            </div>
            {error && !busy && <p className="kid-login__err" role="alert">{error}</p>}
            <div className="kid-login__grid" role="group" aria-label="Rasmli parol">
              {PIN_PICS.map((p, i) => (
                <button key={p.name} type="button" className="kid-login__pic" onClick={() => tap(i)} aria-label={p.name} disabled={busy}>
                  {p.pic}
                </button>
              ))}
            </div>
            {pin.length > 0 && !busy && (
              <button type="button" className="kid-btn kid-btn--wide" onClick={() => setPin([])}>↺ Qaytadan</button>
            )}
          </>
        )}
      </main>
    </div>
  );
}
