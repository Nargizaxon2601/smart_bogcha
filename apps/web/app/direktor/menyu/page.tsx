"use client";

import { useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { Card } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { uid } from "@/lib/demo/format";
import type { Meal, ScheduleItem, WeekDay } from "@/lib/demo/types";
import { dayConflicts } from "@/lib/demo/allergens";
import { ConflictLine } from "@/components/cabinet/Allergy";
import { groupName } from "@/lib/demo/store";

const DAYS: WeekDay[] = ["Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma"];
const MEALS: { key: keyof Meal; label: string }[] = [
  { key: "nonushta", label: "Nonushta" },
  { key: "tushlik", label: "Tushlik" },
  { key: "poldnik", label: "Poldnik" },
];

export default function MenuPage() {
  const { state, updateMenu, updateSchedule } = useDemo();
  const [items, setItems] = useState<ScheduleItem[]>(state.schedule);
  const [saved, setSaved] = useState(false);

  const change = (id: string, patch: Partial<ScheduleItem>) => {
    setSaved(false);
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  };

  const save = () => {
    const sorted = [...items].filter((x) => x.activity.trim()).sort((a, b) => a.time.localeCompare(b.time));
    setItems(sorted);
    updateSchedule(sorted);
    setSaved(true);
  };

  return (
    <div className="cab-grid">
      <Card title="Haftalik ovqatlanish menyusi" className="cab-span-3">
        <p className="cab-muted cab-mb">Katakni bosib tahrirlang — o‘zgarish darhol saqlanadi va ota-onalarga ko‘rinadi.</p>
        <div className="cab-table-wrap">
          <table className="cab-table cab-table--menu">
            <thead>
              <tr>
                <th>Kun</th>
                {MEALS.map((m) => <th key={m.key}>{m.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {DAYS.map((d) => (
                <tr key={d}>
                  <th scope="row">{d}</th>
                  {MEALS.map((m) => (
                    <td key={m.key}>
                      <input
                        className="cab-cell"
                        defaultValue={state.menu[d][m.key]}
                        aria-label={`${d}, ${m.label}`}
                        onBlur={(e) => e.target.value !== state.menu[d][m.key] && updateMenu(d, m.key, e.target.value)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Allergiya bo‘yicha ogohlantirishlar" className="cab-span-3">
        <p className="cab-muted cab-mb">Menyu bolalarning allergiyalari bilan avtomatik solishtiriladi. Taomni o‘zgartirsangiz, ro‘yxat darhol yangilanadi.</p>
        <div className="conflict-days">
          {DAYS.map((d) => {
            const list = dayConflicts(state.children, state.menu, d);
            return (
              <div key={d} className={`conflict-day ${list.length ? "conflict-day--warn" : ""}`}>
                <b>{d}</b>
                {list.length === 0 ? (
                  <span className="cab-ok"><Icon name="check" size={16} /> Muammo yo‘q</span>
                ) : (
                  <ul>
                    {list.map(({ child, conflicts }) => (
                      <li key={child.id}>
                        <span className="conflict-who">⚠ {child.firstName} {child.lastName} <small>({groupName(state, child.groupId)})</small></span>
                        <ConflictLine conflicts={conflicts} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <Card
        title="Kun tartibi"
        className="cab-span-3"
        action={
          <span className="cab-confirm">
            {saved && <span className="cab-ok"><Icon name="check" size={18} /> Saqlandi</span>}
            <button type="button" className="btn btn--primary" onClick={save}>Saqlash</button>
          </span>
        }
      >
        <ul className="cab-sched">
          {items.map((it) => (
            <li key={it.id}>
              <input type="time" className="cab-cell cab-cell--time" value={it.time} onChange={(e) => change(it.id, { time: e.target.value })} aria-label="Vaqt" />
              <input className="cab-cell" value={it.activity} onChange={(e) => change(it.id, { activity: e.target.value })} aria-label="Faoliyat" />
              <button type="button" className="cab-iconbtn cab-iconbtn--sm" aria-label={`${it.activity} — o‘chirish`} onClick={() => { setSaved(false); setItems((xs) => xs.filter((x) => x.id !== it.id)); }}>
                <Icon name="trash" size={18} />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn--ghost cab-mt" onClick={() => { setSaved(false); setItems((xs) => [...xs, { id: uid("t"), time: "16:00", activity: "" }]); }}>
          <Icon name="plus" size={20} /> Qator qo‘shish
        </button>
      </Card>
    </div>
  );
}
