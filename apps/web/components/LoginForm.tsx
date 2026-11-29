"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useLang, type RoleId } from "@/lib/i18n";
import { api, setSession, HOME_OF, type ApiRole, type SessionUser } from "@/lib/api";

const ROLE_IDS: RoleId[] = ["direktor", "tarbiyachi", "otaona", "bola"];
const API_ROLE: Record<RoleId, ApiRole> = { direktor: "DIRECTOR", tarbiyachi: "TEACHER", otaona: "PARENT", bola: "PARENT" };

export function LoginForm({ initialRole = "otaona" }: { initialRole?: RoleId }) {
  const { t } = useLang();
  const router = useRouter();
  const [role, setRole] = useState<RoleId>(initialRole);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setOffline(false);
    try {
      const res = await api<{ token: string; user: SessionUser }>("/auth/login", { body: { phone, password } });
      setSession({ token: res.token, user: res.user });
      // Rol akkauntning o‘zidan olinadi; ota-ona "Bola uchun"ni tanlagan bo‘lsa — bolalar olamiga
      const target = res.user.role === "PARENT" && role === "bola" ? "/bola" : HOME_OF[res.user.role];
      router.push(target);
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      setOffline(msg.startsWith("Server bilan aloqa yo‘q"));
      setBusy(false);
    }
  };

  /** Serversiz namoyish (dars uchun): namuna ma'lumotlar brauzerda */
  const demo = () => {
    setSession({ demo: true, role: API_ROLE[role] });
    router.push(`/${role}`);
  };

  return (
    <form className="login" onSubmit={onSubmit}>
      <fieldset className="login__roles">
        <legend className="login__label">{t.modal.chooseRole}</legend>
        {ROLE_IDS.map((id) => (
          <label key={id} className={`login__role login__role--${id} ${role === id ? "login__role--on" : ""}`}>
            <input type="radio" name="role" value={id} checked={role === id} onChange={() => setRole(id)} />
            {t.roles.items[id].title}
          </label>
        ))}
      </fieldset>

      {role === "bola" && (
        <a href="/bola-kirish" className="login__kid">
          <span aria-hidden="true">🧒</span>
          <span><b>Bola rasmli parol bilan kiradi</b><small>Bolalar kirishiga o‘tish (ota-ona oldin ruxsat bergan qurilmada)</small></span>
        </a>
      )}

      <label className="field">
        <span className="login__label">{role === "bola" ? "Yoki ota-ona telefoni" : t.modal.phone}</span>
        <input type="tel" name="phone" placeholder="+998 __ ___ __ __" autoComplete="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} />
      </label>
      <label className="field">
        <span className="login__label">{t.modal.password}</span>
        <input type="password" name="password" autoComplete="current-password" required minLength={4} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>

      {error && <p className="login__error" role="alert">{error}</p>}

      <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy}>
        {busy ? "Tekshirilmoqda…" : t.modal.submit}
      </button>

      <button type="button" className={`login__demo ${offline ? "login__demo--hi" : ""}`} onClick={demo}>
        Serversiz ko‘rish — namuna rejimi
      </button>
    </form>
  );
}
