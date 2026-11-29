"use client";

import { useState } from "react";
import { attendanceOn } from "@/lib/demo/store";
import { Card, Avatar, Tabs } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate, lastWorkdays, parseIso, weekdayShort, MONTHS } from "@/lib/demo/format";
import type { AttendanceStatus } from "@/lib/demo/types";
import { useTeacher } from "../useTeacher";

const OPTIONS: { value: AttendanceStatus; label: string; short: string; cls: string; color: string }[] = [
  { value: "keldi", label: "Keldi", short: "K", cls: "green", color: "#1FB97A" },
  { value: "kasal", label: "Kasal", short: "B", cls: "orange", color: "#FF8A2B" },
  { value: "sababli", label: "Sababli", short: "S", cls: "blue", color: "#2F6BFF" },
  { value: "kelmadi", label: "Kelmadi", short: "—", cls: "red", color: "#FF5A5F" },
];
const BY = Object.fromEntries(OPTIONS.map((o) => [o.value, o])) as Record<AttendanceStatus, (typeof OPTIONS)[number]>;

const WINDOW = 10; // bir sahifada nechta ish kuni
const nowTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

type View = "kun" | "jurnal";

export default function TeacherAttendance() {
  const { state, workday, group, kids, setAttendance, setCheckOut } = useTeacher();
  const [view, setView] = useState<View>("kun");
  const [page, setPage] = useState(0); // 0 — oxirgi 10 ish kuni, 1 — undan oldingi 10 ta…
  const [date, setDate] = useState(workday);

  const days = lastWorkdays(WINDOW * (page + 1)).slice(0, WINDOW);
  const rangeLabel = `${fmtDate(days[0])} — ${fmtDate(days[days.length - 1])}`;
  const isToday = date === workday;

  const goPage = (p: number) => {
    const next = Math.max(0, p);
    setPage(next);
    const d = lastWorkdays(WINDOW * (next + 1)).slice(0, WINDOW);
    if (!d.includes(date)) setDate(d[d.length - 1]);
  };

  const pickDate = (iso: string) => {
    if (!iso) return;
    const d = parseIso(iso);
    if (d.getDay() === 0 || d.getDay() === 6) return; // dam olish kuni
    setDate(iso);
    // tanlangan sana qaysi oynaga tushishini topamiz
    for (let p = 0; p < 30; p++) {
      if (lastWorkdays(WINDOW * (p + 1)).slice(0, WINDOW).includes(iso)) {
        setPage(p);
        break;
      }
    }
  };

  return (
    <div className="cab-grid">
      <Card className="cab-span-3">
        <div className="cab-toolbar">
          <Tabs<View> label="Ko‘rinish" value={view} onChange={setView} options={[{ value: "kun", label: "Kun bo‘yicha" }, { value: "jurnal", label: "Davomat jurnali" }]} />
          <span className="cab-ml-auto cab-confirm">
            <button type="button" className="cab-iconbtn cab-iconbtn--sm" onClick={() => goPage(page + 1)} aria-label="Oldingi 10 ish kuni">
              <Icon name="chevronLeft" size={18} />
            </button>
            <b className="cab-range-label">{rangeLabel}</b>
            <button type="button" className="cab-iconbtn cab-iconbtn--sm" onClick={() => goPage(page - 1)} disabled={page === 0} aria-label="Keyingi 10 ish kuni">
              <Icon name="chevronRight" size={18} />
            </button>
            <label className="cab-input cab-input--date">
              <span className="sr-only">Sanani tanlash</span>
              <input type="date" max={workday} value={date} onChange={(e) => pickDate(e.target.value)} />
            </label>
            {(page !== 0 || !isToday) && (
              <button type="button" className="btn btn--ghost" onClick={() => { setPage(0); setDate(workday); }}>Bugun</button>
            )}
          </span>
        </div>

        {view === "kun" && (
          <div className="cab-days" role="group" aria-label="Sana">
            {days.map((d) => (
              <button key={d} type="button" className={`cab-day ${d === date ? "cab-day--on" : ""}`} onClick={() => setDate(d)} aria-pressed={d === date}>
                <small>{weekdayShort(d)}</small>
                <b>{parseIso(d).getDate()}</b>
                <small>{MONTHS[parseIso(d).getMonth()].slice(0, 3)}</small>
              </button>
            ))}
          </div>
        )}
      </Card>

      {view === "kun" ? (
        DayView({ date, isToday })
      ) : (
        JournalView({ days, onOpenDay: (d) => { setDate(d); setView("kun"); } })
      )}
    </div>
  );

  // Oddiy render-funksiyalar (komponent emas), shuning uchun har bosishda ro‘yxat qayta yaratilmaydi
  function DayView({ date, isToday }: { date: string; isToday: boolean }) {
    const map = attendanceOn(state, date);
    const unmarked = kids.filter((k) => !map.has(k.id));
    const count = (s: AttendanceStatus) => kids.filter((k) => map.get(k.id)?.status === s).length;
    const gone = kids.filter((k) => map.get(k.id)?.checkOut).length;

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
          title={`${group.name} guruhi — ${fmtDate(date)}${isToday ? " (bugun)" : ""}`}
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
                    <span className={`cab-badge cab-badge--${rec ? ({ keldi: "green", kasal: "orange", sababli: "blue", kelmadi: "red" } as const)[rec.status] : "gray"}`}>
                      {rec ? BY[rec.status].label : "Belgilanmagan"}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      </>
    );
  }

  function JournalView({ days, onOpenDay }: { days: string[]; onOpenDay: (d: string) => void }) {
    const maps = days.map((d) => attendanceOn(state, d));
    return (
      <Card className="cab-span-3" title={`${group.name} guruhi — davomat jurnali`}>
        <div className="cab-legend cab-legend--row cab-mb">
          {OPTIONS.map((o) => (
            <span key={o.value}><span className="cab-jcell" style={{ background: o.color }}>{o.short}</span>{o.label}</span>
          ))}
          <span><span className="cab-jcell cab-jcell--empty" />belgilanmagan</span>
        </div>
        <div className="cab-table-wrap">
          <table className="cab-table cab-journal">
            <thead>
              <tr>
                <th>Bola</th>
                {days.map((d) => (
                  <th key={d} className="cab-journal__day">
                    <button type="button" onClick={() => onOpenDay(d)} title={`${fmtDate(d)} — kunni ochish`}>
                      <small>{weekdayShort(d)}</small>
                      {parseIso(d).getDate()}
                    </button>
                  </th>
                ))}
                <th>Keldi</th>
              </tr>
            </thead>
            <tbody>
              {kids.map((k) => {
                const came = maps.filter((m) => m.get(k.id)?.status === "keldi").length;
                const marked = maps.filter((m) => m.has(k.id)).length;
                return (
                  <tr key={k.id}>
                    <th scope="row">{k.firstName} {k.lastName[0]}.</th>
                    {days.map((d, i) => {
                      const st = maps[i].get(k.id)?.status;
                      return (
                        <td key={d} className="cab-journal__cell">
                          {st ? (
                            <span className="cab-jcell" style={{ background: BY[st].color }} title={`${fmtDate(d)}: ${BY[st].label}`}>{BY[st].short}</span>
                          ) : (
                            <span className="cab-jcell cab-jcell--empty" title={`${fmtDate(d)}: belgilanmagan`} />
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
                  <td key={days[i]} className="cab-journal__cell"><b>{kids.filter((k) => m.get(k.id)?.status === "keldi").length}</b></td>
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
