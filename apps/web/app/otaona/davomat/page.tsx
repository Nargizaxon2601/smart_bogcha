"use client";

import { useState } from "react";
import { Card, Stat } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { addDays, fmtDate, fmtMonth, isoDate, mondayOf, parseIso } from "@/lib/demo/format";
import type { AttendanceStatus } from "@/lib/demo/types";
import { useParent } from "../useParent";

const ST: Record<AttendanceStatus, { label: string; color: string }> = {
  keldi: { label: "Keldi", color: "#1FB97A" },
  kasal: { label: "Kasal", color: "#FF8A2B" },
  sababli: { label: "Sababli", color: "#2F6BFF" },
  kelmadi: { label: "Kelmadi", color: "#FF5A5F" },
};
const HEAD = ["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"];
const FUTURE_DAYS = 28;

export default function ParentAttendance() {
  const { state, workday, child, childName, teacher, setAttendance, clearAttendance, sendMessage } = useParent();
  const [month, setMonth] = useState(workday.slice(0, 7));
  const [picked, setPicked] = useState<string | null>(null);
  const [sent, setSent] = useState("");

  const [y, m] = month.split("-").map(Number);
  const first = isoDate(new Date(y, m - 1, 1));
  const start = mondayOf(first);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i)).filter((d, i) => i < 35 || d.slice(0, 7) === month);
  const recs = new Map(state.attendance.filter((a) => a.childId === child.id).map((a) => [a.date, a]));
  const lastAllowed = addDays(workday, FUTURE_DAYS);

  const inMonth = [...recs.values()].filter((a) => a.date.slice(0, 7) === month && a.date <= workday);
  const count = (s: AttendanceStatus) => inMonth.filter((a) => a.status === s).length;

  const shiftMonth = (k: number) => {
    const d = new Date(y, m - 1 + k, 1);
    setMonth(isoDate(d).slice(0, 7));
    setPicked(null);
  };

  const pickedRec = picked ? recs.get(picked) : undefined;
  const pickedFuture = picked ? picked > workday : false;

  const planAbsence = (d: string) => {
    setAttendance(child.id, d, "sababli");
    sendMessage(child.id, "ota-ona", `Assalomu alaykum! ${child.firstName} ${fmtDate(d)} kuni bog‘chaga kelmaydi (sababli).`);
    setSent(d);
  };
  const cancelAbsence = (d: string) => {
    clearAttendance(child.id, d);
    sendMessage(child.id, "ota-ona", `${fmtDate(d)} kuni uchun berilgan “kelmaydi” xabarini bekor qilaman — ${child.firstName} keladi.`);
    setSent("");
  };

  return (
    <div className="cab-grid">
      <div className="cab-stats">
        <Stat label={`${fmtMonth(month)} — keldi`} value={`${count("keldi")} kun`} icon="attendance" color="#1FB97A" />
        <Stat label="Kasal" value={`${count("kasal")} kun`} icon="clock" color="#FF8A2B" />
        <Stat label="Sababli / kelmadi" value={`${count("sababli") + count("kelmadi")} kun`} icon="clock" color="#2F6BFF" />
      </div>

      <Card
        className="cab-span-2"
        title={fmtMonth(month)}
        action={
          <span className="cab-confirm">
            <button type="button" className="cab-iconbtn cab-iconbtn--sm" onClick={() => shiftMonth(-1)} aria-label="Oldingi oy"><Icon name="chevronLeft" size={18} /></button>
            <button type="button" className="cab-iconbtn cab-iconbtn--sm" onClick={() => shiftMonth(1)} disabled={month >= lastAllowed.slice(0, 7)} aria-label="Keyingi oy"><Icon name="chevronRight" size={18} /></button>
          </span>
        }
      >
        <div className="cal" role="grid" aria-label={`${childName} davomati, ${fmtMonth(month)}`}>
          {HEAD.map((h) => <span key={h} className="cal__head" role="columnheader">{h}</span>)}
          {cells.map((d) => {
            const dt = parseIso(d);
            const weekend = dt.getDay() === 0 || dt.getDay() === 6;
            const other = d.slice(0, 7) !== month;
            const rec = recs.get(d);
            const future = d > workday;
            const selectable = !weekend && !other && d <= lastAllowed;
            return (
              <button
                key={d}
                type="button"
                role="gridcell"
                disabled={!selectable}
                className={`cal__day ${other ? "cal__day--other" : ""} ${weekend ? "cal__day--off" : ""} ${future ? "cal__day--future" : ""} ${d === workday ? "cal__day--today" : ""} ${picked === d ? "cal__day--on" : ""}`}
                style={rec ? { background: ST[rec.status].color, borderColor: ST[rec.status].color, color: rec.status === "kasal" ? "#1F2747" : "#fff" } : undefined}
                onClick={() => setPicked(d)}
                aria-label={`${fmtDate(d)}: ${rec ? ST[rec.status].label : future ? "kelgusi kun" : weekend ? "dam olish" : "belgilanmagan"}`}
              >
                {dt.getDate()}
              </button>
            );
          })}
        </div>
        <div className="cab-legend cab-legend--row cab-mt">
          {(Object.keys(ST) as AttendanceStatus[]).map((k) => (
            <span key={k}><span className="cab-legend__dot" style={{ background: ST[k].color }} />{ST[k].label}</span>
          ))}
        </div>
      </Card>

      <Card title={picked ? fmtDate(picked) : "Kunni tanlang"}>
        {!picked && <p className="cab-muted">Kalendardagi kunni bosing. Kelgusi kunni tanlab, farzandingiz kelmasligini tarbiyachiga oldindan bildirishingiz mumkin.</p>}

        {picked && !pickedFuture && (
          pickedRec ? (
            <div className="day-info">
              <span className="day-info__status" style={{ color: ST[pickedRec.status].color }}>{ST[pickedRec.status].label}</span>
              {pickedRec.status === "keldi" && (
                <dl className="day-info__times">
                  <div><dt>Keldi</dt><dd>{pickedRec.checkIn ?? "—"}</dd></div>
                  <div><dt>Ketdi</dt><dd>{pickedRec.checkOut ?? "—"}</dd></div>
                </dl>
              )}
            </div>
          ) : (
            <p className="cab-muted">Bu kun uchun davomat belgilanmagan.</p>
          )
        )}

        {picked && pickedFuture && (
          pickedRec?.status === "sababli" ? (
            <div className="cab-form">
              <p className="pay-ok"><Icon name="check" size={20} /> Tarbiyachiga xabar berilgan: {child.firstName} bu kuni kelmaydi.</p>
              <button type="button" className="btn btn--ghost btn--block" onClick={() => cancelAbsence(picked)}>Bekor qilish — keladi</button>
            </div>
          ) : (
            <div className="cab-form">
              <p className="cab-muted">{child.firstName} shu kuni bog‘chaga kelmasa, tarbiyachi{teacher ? ` (${teacher.fullName})` : ""} oldindan biladi va xabar yuboriladi.</p>
              <button type="button" className="btn btn--primary btn--block" onClick={() => planAbsence(picked)}>Kelmaydi deb xabar berish</button>
            </div>
          )
        )}
        {sent && sent === picked && <p className="cab-ok cab-mt" role="status">Xabar tarbiyachiga yuborildi</p>}
      </Card>
    </div>
  );
}
