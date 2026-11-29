"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useLang, type RoleId } from "@/lib/i18n";

const ROLE_IDS: RoleId[] = ["direktor", "tarbiyachi", "otaona", "bola"];

export function LoginForm({ initialRole = "otaona" }: { initialRole?: RoleId }) {
  const { t } = useLang();
  const [role, setRole] = useState<RoleId>(initialRole);
  const [sent, setSent] = useState(false);
  const router = useRouter();

  // Hozircha namuna rejimi: tayyor kabinetlar to‘g‘ridan-to‘g‘ri ochiladi.
  const READY: RoleId[] = ["direktor", "tarbiyachi", "otaona", "bola"];

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    // TODO: backend tayyor bo‘lgach — POST /api/auth/login { role, phone, password }
    if (READY.includes(role)) {
      router.push(`/${role}`);
      return;
    }
    setSent(true);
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

      <label className="field">
        <span className="login__label">{t.modal.phone}</span>
        <input type="tel" name="phone" placeholder="+998 __ ___ __ __" autoComplete="tel" required />
      </label>
      <label className="field">
        <span className="login__label">{t.modal.password}</span>
        <input type="password" name="password" autoComplete="current-password" required />
      </label>

      <button type="submit" className="btn btn--primary btn--lg btn--block">{t.modal.submit}</button>
      {sent && <p className="login__note" role="status">{t.modal.note}</p>}
    </form>
  );
}
