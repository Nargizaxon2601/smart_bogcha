"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useLang, type RoleId } from "@/lib/i18n";
import { api, setSession, HOME_OF, type ApiRole, type SessionUser } from "@/lib/api";

const ROLE_IDS: RoleId[] = ["direktor", "tarbiyachi", "otaona", "bola"];
const API_ROLE: Record<RoleId, ApiRole> = { direktor: "DIRECTOR", tarbiyachi: "TEACHER", otaona: "PARENT", bola: "PARENT" };

/* Sinov bosqichi uchun namuna akkauntlar (serverdagi seed bilan bir xil). Ishga tushirishdan oldin olib tashlanadi. */
const TEST_PASSWORD = "parol123";
const TEST_ACCOUNTS: { role: RoleId; name: string; phone: string }[] = [
  { role: "direktor", name: "Direktor", phone: "+998 90 000 00 01" },
  { role: "tarbiyachi", name: "Gulnora Ahmedova — Quyoshcha", phone: "+998 90 111 22 01" },
  { role: "tarbiyachi", name: "Dilfuza Karimova — Kapalak", phone: "+998 90 111 22 02" },
  { role: "tarbiyachi", name: "Mohira Tojiyeva — Lola", phone: "+998 90 111 22 03" },
  { role: "tarbiyachi", name: "Nargiza Saidova — Bulbul", phone: "+998 90 111 22 04" },
  { role: "tarbiyachi", name: "Sayyora Rahimova — Yulduzcha", phone: "+998 90 111 22 05" },
  { role: "otaona", name: "Ota-ona — Quyoshcha guruhi", phone: "+998 93 100 79 19" },
  { role: "otaona", name: "Ota-ona — Kapalak guruhi", phone: "+998 93 110 29 47" },
  { role: "otaona", name: "Ota-ona — Lola guruhi", phone: "+998 93 122 96 51" },
  { role: "otaona", name: "Ota-ona — Bulbul guruhi", phone: "+998 93 137 21 93" },
  { role: "otaona", name: "Ota-ona — Yulduzcha guruhi", phone: "+998 93 150 68 16" },
];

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

      <details className="login__tests">
        <summary>Sinov akkauntlari (parol: {TEST_PASSWORD})</summary>
        <ul>
          {TEST_ACCOUNTS.filter((a) => role === "bola" ? a.role === "otaona" : a.role === role).map((a) => (
            <li key={a.phone}>
              <button type="button" onClick={() => { setPhone(a.phone); setPassword(TEST_PASSWORD); setError(""); }}>
                <b>{a.name}</b>
                <span>{a.phone}</span>
              </button>
            </li>
          ))}
        </ul>
        <small>Akkauntni bosing — telefon va parol avtomatik yoziladi. Yuqorida rolni almashtirsangiz, ro‘yxat ham o‘zgaradi.</small>
      </details>

      <button type="button" className={`login__demo ${offline ? "login__demo--hi" : ""}`} onClick={demo}>
        Serversiz ko‘rish — namuna rejimi
      </button>
    </form>
  );
}
