"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { attendanceOn } from "@/lib/demo/store";
import { Card, Avatar, Empty } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { MoodFace } from "@/components/cabinet/MoodFace";
import { LESSONS, MEAL_LABELS, MEAL_ORDER, MOOD_LABELS, MOOD_ORDER, RATING_LABELS, fmtSleep } from "@/lib/demo/labels";
import { fmtDate } from "@/lib/demo/format";
import type { Child, DailyReport, LessonRating, MealAmount, Mood } from "@/lib/demo/types";
import { useTeacher } from "../useTeacher";
import { childConflicts, hasAllergy } from "@/lib/demo/allergens";
import { AllergyBadges, ConflictLine } from "@/components/cabinet/Allergy";
import { parseIso } from "@/lib/demo/format";
import type { WeekDay } from "@/lib/demo/types";

type Draft = Omit<DailyReport, "updatedAt">;
const MEALS: { key: keyof DailyReport["meals"]; label: string }[] = [
  { key: "nonushta", label: "Nonushta" },
  { key: "tushlik", label: "Tushlik" },
  { key: "poldnik", label: "Poldnik" },
];

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ReportsPage />
    </Suspense>
  );
}

function ReportsPage() {
  const { state, workday, group, kids, saveReport } = useTeacher();
  const params = useSearchParams();
  const router = useRouter();
  const today = attendanceOn(state, workday);
  const present = kids.filter((k) => today.get(k.id)?.status === "keldi");
  const hasReport = (id: string) => state.reports.some((r) => r.childId === id && r.date === workday);

  const fromUrl = params.get("bola");
  const selectedId = present.some((k) => k.id === fromUrl) ? fromUrl! : present.find((k) => !hasReport(k.id))?.id ?? present[0]?.id;
  const child = present.find((k) => k.id === selectedId);
  const select = (id: string) => router.replace(`/tarbiyachi/hisobot?bola=${id}`, { scroll: false });

  const onSaved = () => {
    const next = present.find((k) => k.id !== selectedId && !hasReport(k.id));
    if (next) select(next.id);
  };

  if (present.length === 0) {
    return (
      <Card>
        <Empty>Bugun hali hech kim “Keldi” deb belgilanmagan. Avval davomatni belgilang.</Empty>
      </Card>
    );
  }

  const done = present.filter((k) => hasReport(k.id)).length;

  return (
    <div className="cab-split">
      <Card title={`Bolalar (${done}/${present.length})`} className="cab-split__side">
        <ul className="cab-pick">
          {present.map((k) => {
            const name = `${k.firstName} ${k.lastName}`;
            const ok = hasReport(k.id);
            return (
              <li key={k.id}>
                <button type="button" className={`cab-pick__btn ${k.id === selectedId ? "cab-pick__btn--on" : ""}`} onClick={() => select(k.id)} aria-current={k.id === selectedId}>
                  <Avatar name={name} color={group.color} size={34} />
                  <span>{name}</span>
                  {ok ? <span className="cab-pick__ok" aria-label="Yuborilgan"><Icon name="check" size={16} /></span> : <span className="cab-pick__todo" aria-label="Yozilmagan" />}
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      {child && (
        <ReportForm
          key={child.id}
          child={child}
          date={workday}
          initial={state.reports.find((r) => r.childId === child.id && r.date === workday)}
          menu={state.menu[(["Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma"] as WeekDay[])[parseIso(workday).getDay() - 1] ?? "Dushanba"]}
          onSave={(d) => {
            saveReport(d);
            onSaved();
          }}
        />
      )}
    </div>
  );
}

function ReportForm({ child, date, initial, onSave, menu }: { child: Child; date: string; initial?: DailyReport; onSave: (d: Draft) => void; menu?: { nonushta: string; tushlik: string; poldnik: string } }) {
  const conflicts = childConflicts(child, menu);
  const [d, setD] = useState<Draft>(
    initial ?? {
      childId: child.id,
      date,
      meals: { nonushta: "hammasi", tushlik: "hammasi", poldnik: "hammasi" },
      waterCups: 3,
      sleepMinutes: 90,
      mood: "yaxshi",
      lessons: [],
      note: "",
    }
  );
  const [saved, setSaved] = useState(false);
  const set = (patch: Partial<Draft>) => {
    setSaved(false);
    setD((x) => ({ ...x, ...patch }));
  };

  const toggleLesson = (name: string) => {
    const has = d.lessons.find((l) => l.name === name);
    set({ lessons: has ? d.lessons.filter((l) => l.name !== name) : [...d.lessons, { name, rating: 2 }] });
  };
  const rate = (name: string, rating: LessonRating) => set({ lessons: d.lessons.map((l) => (l.name === name ? { ...l, rating } : l)) });

  return (
    <Card className="cab-split__main" title={`${child.firstName} ${child.lastName} — ${fmtDate(date)}`} action={initial ? <span className="cab-ok"><Icon name="check" size={18} /> Yuborilgan, tahrirlash mumkin</span> : null}>
      <form
        className="cab-report"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(d);
          setSaved(true);
        }}
      >
        {hasAllergy(child) && (
          <div className={`allergy-panel ${conflicts.length ? "" : "allergy-panel--soft"}`} role={conflicts.length ? "alert" : undefined}>
            <p className="allergy-panel__title">⚠ Allergiya: <AllergyBadges child={child} /></p>
            {child.allergyNote && <p>{child.allergyNote}</p>}
            {conflicts.length > 0 && <p><b>Bugungi menyuda:</b> <ConflictLine conflicts={conflicts} /></p>}
          </div>
        )}
        <fieldset className="cab-report__block">
          <legend>Ovqatlanish</legend>
          {MEALS.map((m) => (
            <div key={m.key} className="cab-report__line">
              <span className="cab-report__label">{m.label}</span>
              <span className="cab-seg" role="radiogroup" aria-label={m.label}>
                {MEAL_ORDER.map((a: MealAmount) => (
                  <button key={a} type="button" role="radio" aria-checked={d.meals[m.key] === a} className={`cab-seg__btn cab-seg__btn--${a === "hammasi" ? "green" : a === "yarmi" ? "blue" : a === "oz" ? "orange" : "red"} ${d.meals[m.key] === a ? "cab-seg__btn--on" : ""}`} onClick={() => set({ meals: { ...d.meals, [m.key]: a } })}>
                    {MEAL_LABELS[a]}
                  </button>
                ))}
              </span>
            </div>
          ))}
        </fieldset>

        <div className="cab-report__pair">
          <fieldset className="cab-report__block">
            <legend><Icon name="water" size={18} /> Suv</legend>
            <div className="cab-stepper">
              <button type="button" className="cab-iconbtn" onClick={() => set({ waterCups: Math.max(0, d.waterCups - 1) })} aria-label="Kamaytirish">−</button>
              <output aria-live="polite"><b>{d.waterCups}</b> stakan</output>
              <button type="button" className="cab-iconbtn" onClick={() => set({ waterCups: Math.min(12, d.waterCups + 1) })} aria-label="Ko‘paytirish">+</button>
            </div>
          </fieldset>
          <fieldset className="cab-report__block">
            <legend><Icon name="moon" size={18} /> Kunduzgi uyqu</legend>
            <div className="cab-stepper">
              <button type="button" className="cab-iconbtn" onClick={() => set({ sleepMinutes: Math.max(0, d.sleepMinutes - 10) })} aria-label="10 daqiqa kamaytirish">−</button>
              <output aria-live="polite"><b>{d.sleepMinutes ? fmtSleep(d.sleepMinutes) : "Uxlamadi"}</b></output>
              <button type="button" className="cab-iconbtn" onClick={() => set({ sleepMinutes: Math.min(240, d.sleepMinutes + 10) })} aria-label="10 daqiqa ko‘paytirish">+</button>
            </div>
          </fieldset>
        </div>

        <fieldset className="cab-report__block">
          <legend><Icon name="smile" size={18} /> Kayfiyat</legend>
          <div className="cab-moods" role="radiogroup" aria-label="Kayfiyat">
            {MOOD_ORDER.map((m: Mood) => (
              <button key={m} type="button" role="radio" aria-checked={d.mood === m} className={`cab-mood ${d.mood === m ? "cab-mood--on" : ""}`} style={d.mood === m ? { borderColor: MOOD_LABELS[m].color } : undefined} onClick={() => set({ mood: m })}>
                <MoodFace mood={m} size={36} />
                {MOOD_LABELS[m].label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="cab-report__block">
          <legend>Mashg‘ulotlar</legend>
          <div className="cab-chips">
            {LESSONS.map((l) => {
              const on = d.lessons.some((x) => x.name === l);
              return (
                <button key={l} type="button" aria-pressed={on} className={`cab-chipbtn ${on ? "cab-chipbtn--on" : ""}`} onClick={() => toggleLesson(l)}>
                  {on && <Icon name="check" size={16} />} {l}
                </button>
              );
            })}
          </div>
          {d.lessons.map((l) => (
            <div key={l.name} className="cab-report__line">
              <span className="cab-report__label">{l.name}</span>
              <span className="cab-seg" role="radiogroup" aria-label={`${l.name} natijasi`}>
                {([3, 2, 1] as LessonRating[]).map((r) => (
                  <button key={r} type="button" role="radio" aria-checked={l.rating === r} className={`cab-seg__btn cab-seg__btn--${r === 3 ? "green" : r === 2 ? "blue" : "orange"} ${l.rating === r ? "cab-seg__btn--on" : ""}`} onClick={() => rate(l.name, r)}>
                    {RATING_LABELS[r]}
                  </button>
                ))}
              </span>
            </div>
          ))}
        </fieldset>

        <label className="field">
          <span className="login__label">Ota-onaga izoh</span>
          <textarea className="cab-textarea" rows={3} maxLength={400} value={d.note} onChange={(e) => set({ note: e.target.value })} placeholder="Masalan: bugun she’r yodladi, uyda takrorlab bering." />
        </label>

        <div className="cab-confirm">
          <button type="submit" className="btn btn--primary btn--lg"><Icon name="send" size={20} /> Saqlash va ota-onaga yuborish</button>
          {saved && <span className="cab-ok" role="status"><Icon name="check" size={18} /> Yuborildi</span>}
        </div>
      </form>
    </Card>
  );
}
