"use client";

import { useState } from "react";
import { Card, Avatar, Progress } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { Radar } from "@/components/cabinet/Radar";
import { SKILLS } from "@/lib/demo/labels";
import { fmtMonth, prevMonthKeys } from "@/lib/demo/format";
import type { Assessment, SkillKey } from "@/lib/demo/types";
import { useTeacher } from "../useTeacher";

export default function DevelopmentPage() {
  const { state, currentMonth, group, kids, saveAssessment } = useTeacher();
  const [active, setActive] = useState(kids[0]?.id ?? "");
  const [prevM] = prevMonthKeys(2).slice(0, 1);
  const child = kids.find((k) => k.id === active);

  const get = (cid: string, m: string) => state.assessments.find((a) => a.childId === cid && a.month === m);
  const avg = (m: string, k: SkillKey) => {
    const xs = kids.map((c) => get(c.id, m)?.scores[k]).filter((v): v is number => typeof v === "number");
    return xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : 0;
  };

  return (
    <div className="cab-split">
      <Card title="Bolalar" className="cab-split__side">
        <ul className="cab-pick">
          {kids.map((k) => {
            const name = `${k.firstName} ${k.lastName}`;
            const cur = get(k.id, currentMonth);
            const mean = cur ? SKILLS.reduce((a, s) => a + cur.scores[s.key], 0) / SKILLS.length : 0;
            return (
              <li key={k.id}>
                <button type="button" className={`cab-pick__btn ${k.id === active ? "cab-pick__btn--on" : ""}`} onClick={() => setActive(k.id)}>
                  <Avatar name={name} color={group.color} size={34} />
                  <span>{name}</span>
                  <span className="cab-pick__score">{mean ? mean.toFixed(1) : "—"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <div className="cab-split__main cab-stackgap">
        {child && (
          <Editor
            key={`${child.id}-${currentMonth}`}
            title={`${child.firstName} ${child.lastName}`}
            month={currentMonth}
            prevMonth={prevM}
            current={get(child.id, currentMonth)}
            previous={get(child.id, prevM)}
            childId={child.id}
            onSave={saveAssessment}
          />
        )}

        <Card title={`${group.name} guruhi o‘rtachasi`}>
          <div className="cab-skillbars">
            {SKILLS.map((s) => {
              const now = avg(currentMonth, s.key);
              const before = avg(prevM, s.key);
              return (
                <div key={s.key} className="cab-skillbar">
                  <span className="cab-skillbar__label">{s.label}</span>
                  <Progress value={(now / 5) * 100} color={s.color} />
                  <span className="cab-skillbar__val">
                    {now}
                    {now > before && <small className="cab-up"> ▲ {Math.round((now - before) * 10) / 10}</small>}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Editor({ title, month, prevMonth, current, previous, childId, onSave }: { title: string; month: string; prevMonth: string; current?: Assessment; previous?: Assessment; childId: string; onSave: (a: Assessment) => void }) {
  const blank = Object.fromEntries(SKILLS.map((s) => [s.key, previous?.scores[s.key] ?? 3])) as Record<SkillKey, number>;
  const [scores, setScores] = useState<Record<SkillKey, number>>(current?.scores ?? blank);
  const [note, setNote] = useState(current?.note ?? "");
  const [saved, setSaved] = useState(false);

  return (
    <Card title={`${title} — ${fmtMonth(month)}`}>
      <div className="cab-dev">
        <Radar
          axes={SKILLS.map((s) => s.label)}
          series={[
            ...(previous ? [{ label: fmtMonth(prevMonth), values: SKILLS.map((s) => previous.scores[s.key]), color: "#A0A8C3" }] : []),
            { label: fmtMonth(month), values: SKILLS.map((s) => scores[s.key]), color: "#1FB97A" },
          ]}
        />
        <form
          className="cab-form cab-dev__form"
          onSubmit={(e) => {
            e.preventDefault();
            onSave({ childId, month, scores, note: note.trim() });
            setSaved(true);
          }}
        >
          {SKILLS.map((s) => (
            <label key={s.key} className="cab-range">
              <span className="cab-range__head">
                <b>{s.label}</b>
                <span style={{ color: s.color }}>{scores[s.key]} / 5</span>
              </span>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={scores[s.key]}
                style={{ accentColor: s.color }}
                onChange={(e) => {
                  setSaved(false);
                  setScores((x) => ({ ...x, [s.key]: Number(e.target.value) }));
                }}
              />
            </label>
          ))}
          <label className="field">
            <span className="login__label">Tarbiyachi xulosasi</span>
            <textarea className="cab-textarea" rows={3} value={note} maxLength={400} onChange={(e) => { setSaved(false); setNote(e.target.value); }} placeholder="Masalan: nutqi sezilarli yaxshilandi, rangli qalamlarni yaxshi ushlaydi." />
          </label>
          <div className="cab-confirm">
            <button type="submit" className="btn btn--primary"><Icon name="check" size={20} /> Saqlash</button>
            {saved && <span className="cab-ok" role="status">Saqlandi — ota-ona ko‘radi</span>}
          </div>
        </form>
      </div>
    </Card>
  );
}
