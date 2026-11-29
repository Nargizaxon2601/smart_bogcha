"use client";

import { Card, Progress, LineChart } from "@/components/cabinet/ui";
import { Radar } from "@/components/cabinet/Radar";
import { Icon } from "@/components/cabinet/icons";
import { SKILLS } from "@/lib/demo/labels";
import { fmtMonth, fmtMonthShort } from "@/lib/demo/format";
import { useParent } from "../useParent";

const LEVEL = ["", "Boshlang‘ich", "Rivojlanmoqda", "Yosh me’yorida", "Yaxshi", "A’lo"];

export default function ParentDevelopment() {
  const { state, child, childName, teacher } = useParent();
  const list = state.assessments.filter((a) => a.childId === child.id).sort((a, b) => a.month.localeCompare(b.month));
  const cur = list[list.length - 1];
  const prev = list[list.length - 2];

  if (!cur) {
    return <Card><p className="cab-empty">Hali rivojlanish baholari kiritilmagan.</p></Card>;
  }

  const mean = (a: typeof cur) => SKILLS.reduce((s, k) => s + a.scores[k.key], 0) / SKILLS.length;
  const best = [...SKILLS].sort((a, b) => cur.scores[b.key] - cur.scores[a.key])[0];
  const grown = SKILLS.filter((s) => prev && cur.scores[s.key] > prev.scores[s.key]);

  return (
    <div className="cab-grid">
      <Card title={`${childName} — ${fmtMonth(cur.month)}`} className="cab-span-2">
        <div className="cab-dev">
          <Radar
            axes={SKILLS.map((s) => s.label)}
            series={[
              ...(prev ? [{ label: fmtMonth(prev.month), values: SKILLS.map((s) => prev.scores[s.key]), color: "#A0A8C3" }] : []),
              { label: fmtMonth(cur.month), values: SKILLS.map((s) => cur.scores[s.key]), color: "#E0469C" },
            ]}
          />
          <div className="cab-skillbars cab-dev__form">
            {SKILLS.map((s) => {
              const v = cur.scores[s.key];
              const d = prev ? v - prev.scores[s.key] : 0;
              return (
                <div key={s.key} className="cab-skillbar cab-skillbar--wide">
                  <span className="cab-skillbar__label">{s.label}</span>
                  <Progress value={(v / 5) * 100} color={s.color} />
                  <span className="cab-skillbar__val">{v}/5{d > 0 && <small className="cab-up"> ▲</small>}</span>
                  <small className="cab-skillbar__lvl">{LEVEL[v]}</small>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      <div className="cab-stackgap">
        <Card title="Qisqacha">
          <ul className="dev-facts">
            <li><Icon name="stats" size={20} /> O‘rtacha ball: <b>{mean(cur).toFixed(1)} / 5</b></li>
            <li><Icon name="check" size={20} /> Eng kuchli tomoni: <b>{best.label}</b></li>
            {grown.length > 0 && <li><Icon name="arrowUp" size={20} /> O‘tgan oyga nisbatan o‘sdi: <b>{grown.map((g) => g.label).join(", ")}</b></li>}
          </ul>
        </Card>
        <Card title="Tarbiyachi xulosasi">
          <p className="dev-note">{cur.note || "Tarbiyachi bu oy uchun izoh qoldirmagan."}</p>
          <p className="cab-muted cab-mt">— {teacher?.fullName ?? "Tarbiyachi"}</p>
        </Card>
      </div>

      <Card title="O‘rtacha ball dinamikasi" className="cab-span-3">
        <LineChart data={list.map((a) => ({ label: fmtMonthShort(a.month), value: Math.round(mean(a) * 10) / 10 }))} color="#E0469C" height={170} />
      </Card>
    </div>
  );
}
