"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Icon, type IconName } from "./icons";
import { initials } from "@/lib/demo/format";

export function Card({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`cab-card ${className}`}>
      {(title || action) && (
        <div className="cab-card__head">
          {title && <h2 className="cab-card__title">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, sub, icon, color }: { label: string; value: ReactNode; sub?: ReactNode; icon: IconName; color: string }) {
  return (
    <div className="cab-stat">
      <span className="cab-stat__icon" style={{ background: `${color}1F`, color }}>
        <Icon name={icon} size={26} />
      </span>
      <div>
        <p className="cab-stat__label">{label}</p>
        <p className="cab-stat__value">{value}</p>
        {sub && <p className="cab-stat__sub">{sub}</p>}
      </div>
    </div>
  );
}

export function Avatar({ name, color = "#7B3FF2", size = 38 }: { name: string; color?: string; size?: number }) {
  return (
    <span className="cab-av" style={{ width: size, height: size, background: `${color}22`, color, fontSize: size * 0.38 }}>
      {initials(name)}
    </span>
  );
}

export function Badge({ tone, children }: { tone: "green" | "red" | "orange" | "blue" | "gray" | "violet"; children: ReactNode }) {
  return <span className={`cab-badge cab-badge--${tone}`}>{children}</span>;
}

export function Progress({ value, color }: { value: number; color: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <span className="cab-progress" role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${v}%`, background: color }} />
    </span>
  );
}

/** Oddiy ustunli grafik (SVG, kutubxonasiz). */
export function BarChart({ data, color = "#7B3FF2", height = 180, suffix = "" }: { data: { label: string; value: number }[]; color?: string; height?: number; suffix?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="cab-bars" style={{ height }}>
      {data.map((d) => (
        <div key={d.label} className="cab-bars__col">
          <span className="cab-bars__val">{d.value}{suffix}</span>
          <span className="cab-bars__bar" style={{ height: `${(d.value / max) * 100}%`, background: color }} title={`${d.label}: ${d.value}${suffix}`} />
          <span className="cab-bars__label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Halqa diagramma. */
export function Donut({ parts, size = 150, center }: { parts: { label: string; value: number; color: string }[]; size?: number; center?: ReactNode }) {
  const total = Math.max(1, parts.reduce((a, p) => a + p.value, 0));
  const r = 42;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="cab-donut">
      <div className="cab-donut__chart" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={parts.map((p) => `${p.label}: ${p.value}`).join(", ")}>
          <circle cx="50" cy="50" r={r} fill="none" stroke="#EEF1F8" strokeWidth="14" />
          {parts.map((p) => {
            const len = (p.value / total) * c;
            const el = (
              <circle key={p.label} cx="50" cy="50" r={r} fill="none" stroke={p.color} strokeWidth="14" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} transform="rotate(-90 50 50)" />
            );
            offset += len;
            return el;
          })}
        </svg>
        {center && <div className="cab-donut__center">{center}</div>}
      </div>
      <ul className="cab-legend">
        {parts.map((p) => (
          <li key={p.label}>
            <span className="cab-legend__dot" style={{ background: p.color }} />
            {p.label}
            <b>{p.value}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Chiziqli grafik. */
export function LineChart({ data, color = "#2F6BFF", height = 200, suffix = "" }: { data: { label: string; value: number }[]; color?: string; height?: number; suffix?: string }) {
  const w = 600;
  const h = 200;
  const pad = 24;
  const max = Math.max(1, ...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value));
  const lo = Math.max(0, min - (max - min) * 0.3);
  const x = (i: number) => pad + (i * (w - pad * 2)) / Math.max(1, data.length - 1);
  const y = (v: number) => h - pad - ((v - lo) / Math.max(1, max - lo)) * (h - pad * 2);
  const pts = data.map((d, i) => `${x(i)},${y(d.value)}`).join(" ");
  return (
    <div className="cab-line">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ height }} role="img" aria-label={data.map((d) => `${d.label}: ${d.value}${suffix}`).join(", ")}>
        {[0.25, 0.5, 0.75].map((t) => (
          <line key={t} x1={pad} x2={w - pad} y1={pad + t * (h - pad * 2)} y2={pad + t * (h - pad * 2)} stroke="#EEF1F8" strokeWidth="2" />
        ))}
        <polygon points={`${x(0)},${h - pad} ${pts} ${x(data.length - 1)},${h - pad}`} fill={color} opacity="0.12" />
        <polyline points={pts} fill="none" stroke={color} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="cab-line__labels">
        {data.map((d) => (
          <span key={d.label}>
            <b>{d.value}{suffix}</b>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Dialog({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", onKey);
    ref.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal cab-dialog" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <div className="modal__head">
          <h2 className="modal__title">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Yopish">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="cab-empty">{children}</p>;
}

export function Tabs<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="cab-tabs" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} className={`cab-tab ${o.value === value ? "cab-tab--on" : ""}`} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
