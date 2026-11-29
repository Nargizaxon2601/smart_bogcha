"use client";

import { useState } from "react";
import { attendanceOn } from "@/lib/demo/store";
import { Card, Avatar, Tabs } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { addDays, fmtDate, fmtWeek, mondayOf, parseIso, weekDays, weekdayShort, MONTHS } from "@/lib/demo/format";
import type { AttendanceStatus } from "@/lib/demo/types";
import { useTeacher } from "../useTeacher";

const OPTIONS: { value: AttendanceStatus; label: string; short: string; cls: "green" | "orange" | "blue" | "red"; color: string }[] = [
  { value: "keldi", label: "Keldi", short: "K", cls: "green", color: "#1FB97A" },
  { value: "kasal", label: "Kasal", short: "B", cls: "orange", color: "#FF8A2B" },
  { value: "sababli", label: "Sababli", short: "S", cls: "blue", color: "#2F6BFF" },
  { value: "kelmadi", label: "Kelmadi", short: "—", cls: "red", color: "#FF5A5F" },
];
const BY = Object.fromEntries(OPTIONS.map((o) => [o.value, o])) as Record<AttendanceStatus, (typeof OPTIONS)[number]>;

const FUTURE_WEEKS = 4; // oldindan belgilash uchun necha hafta oldinga
const JOURNAL_WEEKS = 4; // jurnalda nechta hafta ko‘rinadi

const nowTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

type View = "kun" | "jurnal";
type DayKind = "past" | "today" | "future";

export default function TeacherAttendance() {
  const { state, workday, group, kids, setAttendance, clearAttendance, setCheckOut } = useTeacher();
  const [view, setView] = useState<View>("kun");
  const [date, setDate] = useState(workday);

  const thisMonday = mondayOf(workday);
  const maxMonday = addDays(thisMonday, 7 * FUTURE_WEEKS);
  const monday = mondayOf(date);
  const days = weekDays(monday);
  const kindOf = (d: string): DayKind => (d < workday ? "past" : d === workday ? "today" : "future");
  const kind = kindOf(date);

  const goWeek = (delta: number) => {
    const m = addDays(monday, 7 * delta);
    if (m > maxMonday) return;
    // Bugungi haftaga qaytilsa — bugunga, aks holda haftaning o‘sha kuniga
    const sameWeekday = addDays(m, Math.max(0, days.indexOf(date)));
    setDate(m === thisMonday ? workday : sameWeekday);
  };

  const pickDate = (iso: string) => {
    if (!iso) return;
    const wd = parseIso(iso).getDay();
    if (wd === 0 || wd === 6) return; // dam olish kuni
    if (mondayOf(iso) > maxMonday) return;
    setDate(iso);
  };

  return (
    <div className="cab-grid">
      <Card className="cab-span-3">
        <div className="cab-toolbar">
          <Tabs<View> label="Ko‘rinish" value={view} onChange={setView} options={[{ value: "kun", label: "Kun bo‘yicha" }, { value: "jurnal", label: "Davomat jurnali" }]} />
          <span className="cab-ml-auto cab-confirm">
            <button type="button" className="cab-iconbtn cab-iconbtn--sm" onClick={() => goWeek(-1)} aria-label="Oldingi hafta">
              <Icon name="chevronLeft" size={18} />
            </button>
            <b className="cab-range-label">
              {fmtWeek(monday)}
              {monday === thisMonday ? " · shu hafta" : monday > thisMonday ? " · kelgusi" : ""}
            </b>
            <button type="button" className="cab-iconbtn cab-iconbtn--sm" onClick={() => goWeek(1)} disabled={addDays(monday, 7) > maxMonday} aria-label="Keyingi hafta">
              <Icon name="chevronRight" size={18} />
            </button>
            <label className="cab-input cab-input--date">
              <span className="sr-only">Sanani tanlash</span>
              <input type="date" max={addDays(maxMonday, 4)} value={date} onChange={(e) => pickDate(e.target.value)} />
            </label>
            {date !== workday && (
              <button type="button" className="btn btn--ghost" onClick={() => setDate(workday)}>Bugun</button>
            )}
          </span>
        </div>

        {view === "kun" && (
          <div className="cab-days" role="group" aria-label="Hafta kunlari">
            {days.map((d) => {
              const k = kindOf(d);
              return (
                <button key={d} type="button" className={`cab-day cab-day--${k} ${d === date ? "cab-day--on" : ""}`} onClick={() => setDate(d)} aria-pressed={d === date}>
                  <small>{weekdayShort(d)}</small>
                  <b>{parseIso(d).getDate()}</b>
                  <small>{k === "today" ? "bugun" : MONTHS[parseIso(d).getMonth()].slice(0, 3)}</small>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {view === "kun" ? DayView(date, kind) : JournalView()}
    </div>
  );

  /* ---------- Bir kunlik ko‘rinish (oddiy render-funksiya, komponent emas) ---------- */
  function DayView(date: string, kind: DayKind) {
    const map = attendanceOn(state, date);
    const unmarked = kids.filter((k) => !map.has(k.id));
    const count = (s: AttendanceStatus) => kids.filter((k) => map.get(k.id)?.status === s).length;
    const gone = kids.filter((k) => map.get(k.id)?.checkOut).length;
    const title = `${group.name} guruhi — ${fmtDate(date)}${kind === "today" ? " (bugun)" : ""}`;

    if (kind === "future") {
      const planned = kids.filter((k) => map.get(k.id)?.status === "sababli");
      return (
        <Card className="cab-span-3" title={title}>
          <p className="cab-readonly cab-readonly--plan">
            <Icon name="clock" size={18} /> Kelgusi kun. Ota-ona farzandi kelmasligini oldindan aytgan bo‘lsa, “Sababli” deb belgilang. Qolgan belgilar o‘sha kuni qo‘yiladi.
          </p>
          <p className="cab-muted cab-mb">Oldindan belgilangan: <b>{planned.length}</b> ta bola</p>
          <ul className="cab-att">
            {kids.map((k) => {
              const name = `${k.firstName} ${k.lastName}`;
              const on = map.get(k.id)?.status === "sababli";
              return (
                <li key={k.id} className="cab-att__row">
                  <span className="cab-person">
                    <Avatar name={name} color={group.color} />
                    <span><b>{name}</b><small>{k.parentName}</small></span>
                  </span>
                  <button
                    type="button"
                    aria-pressed={on}
                    className={`cab-seg__btn cab-seg__btn--blue ${on ? "cab-seg__btn--on" : ""}`}
                    onClick={() => (on ? clearAttendance(k.id, date) : setAttendance(k.id, date, "sababli"))}
                  >
                    {on ? "Sababli · bekor qilish" : "Sababli deb belgilash"}
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      );
    }

    const isToday = kind === "today";
    return (
      <>
        <div className="cab-stats">
          {OPTIONS.map((o) => (
            <div key={o.value} className={`cab-mini cab-mini--${o.cls}`}><b>{count(o.value)}</b><span>{o.label}</span></div>
          ))}
          <div className="cab-mini cab-mini--gray"><b>{isToday ? gone : unmarked.length}</b><span>{isToday ? "Uyga ketdi" : "Belgilanmagan"}</span></div>
        </div>

        <Card
          className="cab-span-3"
          title={title}
          action={
            isToday && unmarked.length > 0 ? (
              <button type="button" className="btn btn--ghost" onClick={() => unmarked.forEach((k) => setAttendance(k.id, date, "keldi"))}>
                Qolgan {unmarked.length} tasini “Keldi” deb belgilash
              </button>
            ) : null
          }
        >
          {!isToday && (
            <p className="cab-readonly">
              <Icon name="clock" size={18} /> O‘tgan kun — faqat ko‘rish uchun. Xatolik bo‘lsa, direktor “Davomat” bo‘limida tuzatishi mumkin.
            </p>
          )}
          <ul className="cab-att">
            {kids.map((k) => {
              const rec = map.get(k.id);
              const name = `${k.firstName} ${k.lastName}`;
              return (
                <li key={k.id} className="cab-att__row">
                  <span className="cab-person">
                    <Avatar name={name} color={group.color} />
                    <span>
                      <b>{name}</b>
                      <small>{rec?.status === "keldi" ? <>Keldi {rec.checkIn}{rec.checkOut ? ` · ketdi ${rec.checkOut}` : ""}</> : k.parentName}</small>
                    </span>
                  </span>
                  {isToday ? (
                    <span className="cab-confirm">
                      <span className="cab-seg" role="radiogroup" aria-label={`${name} davomati`}>
                        {OPTIONS.map((o) => (
                          <button key={o.value} type="button" role="radio" aria-checked={rec?.status === o.value} className={`cab-seg__btn cab-seg__btn--${o.cls} ${rec?.status === o.value ? "cab-seg__btn--on" : ""}`} onClick={() => setAttendance(k.id, date, o.value)}>
                            {o.label}
                          </button>
                        ))}
                      </span>
                      {rec?.status === "keldi" &&
                        (rec.checkOut ? (
                          <button type="button" className="cab-btn-sm" onClick={() => setCheckOut(k.id, date, undefined)}>Bekor qilish</button>
                        ) : (
                          <button type="button" className="cab-btn-sm cab-btn-sm--ok" onClick={() => setCheckOut(k.id, date, nowTime())}>
                            <Icon name="logout" size={16} /> Ketdi
                          </button>
                        ))}
                    </span>
                  ) : (
                    <span className={`cab-badge cab-badge--${rec ? BY[rec.status].cls : "gray"}`}>{rec ? BY[rec.status].label : "Belgilanmagan"}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      </>
    );
  }

  /* ---------- Jurnal: tanlangan hafta va undan oldingi 3 hafta ---------- */
  function JournalView() {
    const weeks = Array.from({ length: JOURNAL_WEEKS }, (_, i) => addDays(monday, -7 * (JOURNAL_WEEKS - 1 - i)));
    const cols = weeks.flatMap((m) => weekDays(m));
    const maps = cols.map((d) => attendanceOn(state, d));
    const counted = cols.map((d) => kindOf(d) !== "future");

    return (
      <Card className="cab-span-3" title={`${group.name} guruhi — davomat jurnali (${JOURNAL_WEEKS} hafta)`}>
        <div className="cab-legend cab-legend--row cab-mb">
          {OPTIONS.map((o) => (
            <span key={o.value}><span className="cab-jcell" style={{ background: o.color }}>{o.short}</span>{o.label}</span>
          ))}
          <span><span className="cab-jcell cab-jcell--empty" />belgilanmagan</span>
          <span><span className="cab-jcell cab-jcell--future" />kelgusi kun</span>
        </div>
        <div className="cab-table-wrap">
          <table className="cab-table cab-journal">
            <thead>
              <tr>
                <th rowSpan={2}>Bola</th>
                {weeks.map((m) => (
                  <th key={m} colSpan={5} className="cab-journal__week cab-journal__sep">{fmtWeek(m)}</th>
                ))}
                <th rowSpan={2}>Keldi</th>
              </tr>
              <tr>
                {cols.map((d, i) => (
                  <th key={d} className={`cab-journal__day ${i % 5 === 0 ? "cab-journal__sep" : ""} ${kindOf(d) === "today" ? "cab-journal__today" : ""}`}>
                    <button type="button" onClick={() => { setDate(d); setView("kun"); }} title={`${fmtDate(d)} — kunni ochish`}>
                      <small>{weekdayShort(d)}</small>
                      {parseIso(d).getDate()}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {kids.map((k) => {
                const came = maps.filter((m, i) => counted[i] && m.get(k.id)?.status === "keldi").length;
                const marked = maps.filter((m, i) => counted[i] && m.has(k.id)).length;
                return (
                  <tr key={k.id}>
                    <th scope="row">{k.firstName} {k.lastName[0]}.</th>
                    {cols.map((d, i) => {
                      const st = maps[i].get(k.id)?.status;
                      return (
                        <td key={d} className={`cab-journal__cell ${i % 5 === 0 ? "cab-journal__sep" : ""}`}>
                          {st ? (
                            <span className="cab-jcell" style={{ background: BY[st].color }} title={`${fmtDate(d)}: ${BY[st].label}`}>{BY[st].short}</span>
                          ) : (
                            <span className={`cab-jcell ${counted[i] ? "cab-jcell--empty" : "cab-jcell--future"}`} title={`${fmtDate(d)}: ${counted[i] ? "belgilanmagan" : "kelgusi kun"}`} />
                          )}
                        </td>
                      );
                    })}
                    <td><b>{came}</b><span className="cab-muted">/{marked}</span></td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Jami keldi</th>
                {maps.map((m, i) => (
                  <td key={cols[i]} className={`cab-journal__cell ${i % 5 === 0 ? "cab-journal__sep" : ""}`}>
                    {counted[i] ? <b>{kids.filter((k) => m.get(k.id)?.status === "keldi").length}</b> : <span className="cab-muted">·</span>}
                  </td>
                ))}
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
    );
  }
}
