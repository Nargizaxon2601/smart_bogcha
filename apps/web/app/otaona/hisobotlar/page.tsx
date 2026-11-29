"use client";

import { useState } from "react";
import { Card, Stat } from "@/components/cabinet/ui";
import { ReportView } from "@/components/cabinet/ReportView";
import { MoodFace } from "@/components/cabinet/MoodFace";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate, parseIso, weekdayShort } from "@/lib/demo/format";
import { MOOD_LABELS, fmtSleep } from "@/lib/demo/labels";
import type { MealAmount, WeekDay } from "@/lib/demo/types";
import { useParent } from "../useParent";

const DAYS: WeekDay[] = ["Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma"];
const EAT: Record<MealAmount, number> = { hammasi: 1, yarmi: 0.5, oz: 0.25, yemadi: 0 };

export default function ParentReports() {
  const { state, child } = useParent();
  const reports = state.reports.filter((r) => r.childId === child.id).sort((a, b) => b.date.localeCompare(a.date));
  const [open, setOpen] = useState<string | null>(reports[0]?.date ?? null);

  const last5 = reports.slice(0, 5);
  const avgSleep = last5.length ? Math.round(last5.reduce((a, r) => a + r.sleepMinutes, 0) / last5.length / 5) * 5 : 0;
  const eaten = last5.length ? Math.round((last5.reduce((a, r) => a + EAT[r.meals.nonushta] + EAT[r.meals.tushlik] + EAT[r.meals.poldnik], 0) / (last5.length * 3)) * 100) : 0;
  const water = last5.length ? Math.round((last5.reduce((a, r) => a + r.waterCups, 0) / last5.length) * 10) / 10 : 0;
  const goodMood = last5.filter((r) => r.mood === "a'lo" || r.mood === "yaxshi").length;

  return (
    <div className="cab-grid">
      <div className="cab-stats">
        <Stat label="Ovqatni yeyishi (oxirgi 5 kun)" value={`${eaten}%`} sub="porsiyaning o‘rtacha qismi" icon="menu" color="#1FB97A" />
        <Stat label="O‘rtacha kunduzgi uyqu" value={avgSleep ? fmtSleep(avgSleep) : "—"} icon="moon" color="#7B3FF2" />
        <Stat label="O‘rtacha suv" value={`${water} stakan`} icon="water" color="#2F6BFF" />
        <Stat label="Yaxshi kayfiyatdagi kunlar" value={`${goodMood} / ${last5.length}`} icon="smile" color="#E0469C" />
      </div>

      <Card title="Kunlar bo‘yicha" className="cab-span-3">
        {reports.length === 0 && <p className="cab-empty">Hali hisobot yo‘q.</p>}
        <ul className="rep-list">
          {reports.map((r) => {
            const isOpen = open === r.date;
            const dayName = DAYS[parseIso(r.date).getDay() - 1] ?? "Dushanba";
            return (
              <li key={r.date} className={`rep-list__item ${isOpen ? "rep-list__item--open" : ""}`}>
                <button type="button" className="rep-list__head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : r.date)}>
                  <span className="rep-list__date">
                    <small>{weekdayShort(r.date)}</small>
                    <b>{parseIso(r.date).getDate()}</b>
                  </span>
                  <MoodFace mood={r.mood} size={30} />
                  <span className="cab-list__main">
                    <b>{fmtDate(r.date)} · {MOOD_LABELS[r.mood].label}</b>
                    <small>{r.note || r.lessons.map((l) => l.name).join(", ")}</small>
                  </span>
                  <Icon name={isOpen ? "arrowUp" : "chevronRight"} size={20} />
                </button>
                {isOpen && (
                  <div className="rep-list__body">
                    <ReportView report={r} menu={state.menu[dayName]} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
