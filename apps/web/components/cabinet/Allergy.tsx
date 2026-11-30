"use client";

import { useState } from "react";
import { ALLERGENS, allergenByKey, type MealConflict } from "@/lib/demo/allergens";
import type { Child } from "@/lib/demo/types";
import { Icon } from "./icons";

/** Bolaning allergiyalari — kichik belgilar */
export function AllergyBadges({ child, compact = false }: { child: Pick<Child, "allergies" | "allergyNote">; compact?: boolean }) {
  const keys = child.allergies ?? [];
  if (!keys.length && !child.allergyNote) return null;
  return (
    <span className="allergy-badges" title={child.allergyNote || undefined}>
      {keys.map((k) => {
        const a = allergenByKey(k);
        return (
          <span key={k} className="allergy-badge">
            <span aria-hidden="true">{a?.pic ?? "⚠"}</span>
            {!compact && (a?.label ?? k)}
            {compact && <span className="sr-only">{a?.label ?? k}</span>}
          </span>
        );
      })}
      {child.allergyNote && !keys.length && <span className="allergy-badge">⚠ {compact ? "" : "izoh"}</span>}
    </span>
  );
}

/** Allergiyalarni tanlash va izoh — direktor, tarbiyachi va ota-ona uchun */
export function AllergyEditor({
  initial,
  initialNote,
  onSave,
  onCancel,
  saveLabel = "Saqlash",
}: {
  initial: string[];
  initialNote: string;
  onSave: (keys: string[], note: string) => void;
  onCancel?: () => void;
  saveLabel?: string;
}) {
  const [keys, setKeys] = useState<string[]>(initial);
  const [note, setNote] = useState(initialNote);
  const [saved, setSaved] = useState(false);
  const toggle = (k: string) => {
    setSaved(false);
    setKeys((xs) => (xs.includes(k) ? xs.filter((x) => x !== k) : [...xs, k]));
  };

  return (
    <div className="allergy-editor">
      <div className="cab-chips" role="group" aria-label="Allergenlar">
        {ALLERGENS.map((a) => (
          <button key={a.key} type="button" aria-pressed={keys.includes(a.key)} className={`cab-chipbtn ${keys.includes(a.key) ? "cab-chipbtn--danger" : ""}`} onClick={() => toggle(a.key)}>
            <span aria-hidden="true">{a.pic}</span> {a.label}
          </button>
        ))}
      </div>
      <label className="field">
        <span className="login__label">Qo‘shimcha izoh (boshqa allergiya, dori, shifokor tavsiyasi)</span>
        <input value={note} maxLength={300} onChange={(e) => { setSaved(false); setNote(e.target.value); }} placeholder="Masalan: kivi, dori — paratsetamol" />
      </label>
      <div className="cab-confirm">
        <button type="button" className="btn btn--primary" onClick={() => { onSave(keys, note); setSaved(true); }}>
          <Icon name="check" size={18} /> {saveLabel}
        </button>
        {onCancel && <button type="button" className="cab-btn-sm" onClick={onCancel}>Bekor qilish</button>}
        {saved && <span className="cab-ok" role="status">Saqlandi</span>}
        {!keys.length && !note && <span className="cab-muted">Allergiya yo‘q</span>}
      </div>
    </div>
  );
}

/** Menyu bo‘yicha ogohlantirish satri */
export function ConflictLine({ conflicts }: { conflicts: MealConflict[] }) {
  return (
    <span className="conflict-line">
      {conflicts.map((c) => (
        <span key={c.meal}>
          <b>{c.mealLabel}:</b> {c.dish} — <em>{c.allergens.map((a) => a.label.toLowerCase()).join(", ")}</em>
        </span>
      ))}
    </span>
  );
}

/** Yulduzchalar (ko‘rsatish yoki tanlash) */
export function Stars({ value, onChange, size = 22, label = "Baho" }: { value: number; onChange?: (v: number) => void; size?: number; label?: string }) {
  if (!onChange) {
    const full = Math.round(value);
    return (
      <span className="stars" role="img" aria-label={`${label}: ${value.toFixed(1)} / 5`} style={{ fontSize: size }}>
        {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= full ? "on" : ""}>★</span>)}
      </span>
    );
  }
  return (
    <span className="stars stars--pick" role="radiogroup" aria-label={label} style={{ fontSize: size }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" role="radio" aria-checked={value === i} aria-label={`${i} yulduz`} className={i <= value ? "on" : ""} onClick={() => onChange(i)}>
          ★
        </button>
      ))}
    </span>
  );
}
