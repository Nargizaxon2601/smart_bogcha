"use client";

import { useState } from "react";
import { useDemo, attendanceOn } from "@/lib/demo/store";
import { Card, Avatar, Tabs } from "@/components/cabinet/ui";
import { fmtDate, lastWorkdays, weekdayShort } from "@/lib/demo/format";
import type { AttendanceStatus } from "@/lib/demo/types";

const OPTIONS: { value: AttendanceStatus; label: string; cls: string }[] = [
  { value: "keldi", label: "Keldi", cls: "green" },
  { value: "kasal", label: "Kasal", cls: "orange" },
  { value: "sababli", label: "Sababli", cls: "blue" },
  { value: "kelmadi", label: "Kelmadi", cls: "red" },
];

export default function AttendancePage() {
  const { state, workday, setAttendance } = useDemo();
  const days = lastWorkdays(10);
  const [date, setDate] = useState(workday);
  const [group, setGroup] = useState(state.groups[0]?.id ?? "");
  const map = attendanceOn(state, date);
  const kids = state.children.filter((c) => c.groupId === group).sort((a, b) => a.firstName.localeCompare(b.firstName));
  const g = state.groups.find((x) => x.id === group);

  const count = (s: AttendanceStatus) => kids.filter((c) => map.get(c.id)?.status === s).length;
  const unmarked = kids.filter((c) => !map.has(c.id));

  return (
    <div className="cab-grid">
      <Card className="cab-span-3">
        <div className="cab-days" role="group" aria-label="Sana">
          {days.map((d) => (
            <button key={d} type="button" className={`cab-day ${d === date ? "cab-day--on" : ""}`} onClick={() => setDate(d)} aria-pressed={d === date}>
              <small>{weekdayShort(d)}</small>
              <b>{fmtDate(d).split("-")[0]}</b>
            </button>
          ))}
        </div>
        <Tabs label="Guruh" value={group} onChange={setGroup} options={state.groups.map((x) => ({ value: x.id, label: x.name }))} />
      </Card>

      <div className="cab-stats cab-span-3">
        {OPTIONS.map((o) => (
          <div key={o.value} className={`cab-mini cab-mini--${o.cls}`}>
            <b>{count(o.value)}</b>
            <span>{o.label}</span>
          </div>
        ))}
        <div className="cab-mini cab-mini--gray"><b>{unmarked.length}</b><span>Belgilanmagan</span></div>
      </div>

      <Card
        className="cab-span-3"
        title={`${g?.name ?? ""} guruhi — ${fmtDate(date)}`}
        action={
          unmarked.length > 0 ? (
            <button type="button" className="btn btn--ghost" onClick={() => unmarked.forEach((c) => setAttendance(c.id, date, "keldi"))}>
              Qolganlarni “Keldi” deb belgilash
            </button>
          ) : null
        }
      >
        <ul className="cab-att">
          {kids.map((c) => {
            const rec = map.get(c.id);
            const name = `${c.firstName} ${c.lastName}`;
            return (
              <li key={c.id} className="cab-att__row">
                <span className="cab-person">
                  <Avatar name={name} color={g?.color} />
                  <span>
                    <b>{name}</b>
                    <small>{rec?.status === "keldi" ? `Keldi ${rec.checkIn ?? ""}${rec.checkOut ? ` · ketdi ${rec.checkOut}` : ""}` : c.parentName}</small>
                  </span>
                </span>
                <span className="cab-seg" role="radiogroup" aria-label={`${name} davomati`}>
                  {OPTIONS.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={rec?.status === o.value}
                      className={`cab-seg__btn cab-seg__btn--${o.cls} ${rec?.status === o.value ? "cab-seg__btn--on" : ""}`}
                      onClick={() => setAttendance(c.id, date, o.value)}
                    >
                      {o.label}
                    </button>
                  ))}
                </span>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
