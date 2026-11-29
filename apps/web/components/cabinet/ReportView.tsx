import type { DailyReport, MealAmount } from "@/lib/demo/types";
import { MEAL_LABELS, MOOD_LABELS, RATING_LABELS, fmtSleep } from "@/lib/demo/labels";
import { MoodFace } from "./MoodFace";
import { Icon } from "./icons";

const MEAL_PCT: Record<MealAmount, number> = { hammasi: 100, yarmi: 50, oz: 25, yemadi: 0 };
const MEAL_COLOR: Record<MealAmount, string> = { hammasi: "#1FB97A", yarmi: "#2F6BFF", oz: "#FF8A2B", yemadi: "#FF5A5F" };
const MEALS: { key: keyof DailyReport["meals"]; label: string }[] = [
  { key: "nonushta", label: "Nonushta" },
  { key: "tushlik", label: "Tushlik" },
  { key: "poldnik", label: "Poldnik" },
];

/** Ota-ona uchun kunlik hisobot ko‘rinishi (Bugun va Hisobotlar sahifalarida). */
export function ReportView({ report, menu, compact = false }: { report: DailyReport; menu?: Record<string, string>; compact?: boolean }) {
  return (
    <div className={`rep ${compact ? "rep--compact" : ""}`}>
      <div className="rep__tiles">
        <div className="rep__tile" style={{ background: `${MOOD_LABELS[report.mood].color}14` }}>
          <MoodFace mood={report.mood} size={compact ? 34 : 44} />
          <span><small>Kayfiyat</small><b>{MOOD_LABELS[report.mood].label}</b></span>
        </div>
        <div className="rep__tile rep__tile--sleep">
          <span className="rep__ico"><Icon name="moon" size={24} /></span>
          <span><small>Kunduzgi uyqu</small><b>{report.sleepMinutes ? fmtSleep(report.sleepMinutes) : "Uxlamadi"}</b></span>
        </div>
        <div className="rep__tile rep__tile--water">
          <span className="rep__ico"><Icon name="water" size={24} /></span>
          <span>
            <small>Suv</small>
            <b>{report.waterCups} stakan</b>
          </span>
          <span className="rep__cups" aria-hidden="true">
            {Array.from({ length: Math.min(report.waterCups, 8) }).map((_, i) => <i key={i} />)}
          </span>
        </div>
      </div>

      <div className="rep__meals">
        {MEALS.map((m) => {
          const a = report.meals[m.key];
          return (
            <div key={m.key} className="rep__meal">
              <span className="rep__meal-head">
                <b>{m.label}</b>
                <span style={{ color: MEAL_COLOR[a] }}>{MEAL_LABELS[a]}</span>
              </span>
              {menu?.[m.key] && !compact && <small className="cab-muted">{menu[m.key]}</small>}
              <span className="cab-progress"><span style={{ width: `${Math.max(MEAL_PCT[a], 4)}%`, background: MEAL_COLOR[a] }} /></span>
            </div>
          );
        })}
      </div>

      {report.lessons.length > 0 && (
        <div className="rep__lessons">
          {report.lessons.map((l) => (
            <span key={l.name} className={`rep__lesson rep__lesson--${l.rating}`}>
              {l.name} · <b>{RATING_LABELS[l.rating]}</b>
            </span>
          ))}
        </div>
      )}

      {report.note && (
        <blockquote className="rep__note">
          <Icon name="chat" size={20} />
          <span>{report.note}</span>
        </blockquote>
      )}
    </div>
  );
}
