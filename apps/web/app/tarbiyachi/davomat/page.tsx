"use client";

import { attendanceOn } from "@/lib/demo/store";
import { Card, Avatar } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate } from "@/lib/demo/format";
import type { AttendanceStatus } from "@/lib/demo/types";
import { useTeacher } from "../useTeacher";

const OPTIONS: { value: AttendanceStatus; label: string; cls: string }[] = [
  { value: "keldi", label: "Keldi", cls: "green" },
  { value: "kasal", label: "Kasal", cls: "orange" },
  { value: "sababli", label: "Sababli", cls: "blue" },
  { value: "kelmadi", label: "Kelmadi", cls: "red" },
];

const nowTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export default function TeacherAttendance() {
  const { state, workday, group, kids, setAttendance, setCheckOut } = useTeacher();
  const map = attendanceOn(state, workday);
  const unmarked = kids.filter((k) => !map.has(k.id));
  const count = (s: AttendanceStatus) => kids.filter((k) => map.get(k.id)?.status === s).length;
  const gone = kids.filter((k) => map.get(k.id)?.checkOut).length;

  return (
    <div className="cab-grid">
      <div className="cab-stats">
        {OPTIONS.map((o) => (
          <div key={o.value} className={`cab-mini cab-mini--${o.cls}`}><b>{count(o.value)}</b><span>{o.label}</span></div>
        ))}
        <div className="cab-mini cab-mini--gray"><b>{gone}</b><span>Uyga ketdi</span></div>
      </div>

      <Card
        className="cab-span-3"
        title={`${group.name} guruhi — ${fmtDate(workday)}`}
        action={
          unmarked.length > 0 ? (
            <button type="button" className="btn btn--ghost" onClick={() => unmarked.forEach((k) => setAttendance(k.id, workday, "keldi"))}>
              Qolgan {unmarked.length} tasini “Keldi” deb belgilash
            </button>
          ) : null
        }
      >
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
                    <small>
                      {rec?.status === "keldi" ? (
                        <>Keldi {rec.checkIn}{rec.checkOut ? ` · ketdi ${rec.checkOut}` : ""}</>
                      ) : (
                        k.parentName
                      )}
                    </small>
                  </span>
                </span>
                <span className="cab-confirm">
                  <span className="cab-seg" role="radiogroup" aria-label={`${name} davomati`}>
                    {OPTIONS.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        role="radio"
                        aria-checked={rec?.status === o.value}
                        className={`cab-seg__btn cab-seg__btn--${o.cls} ${rec?.status === o.value ? "cab-seg__btn--on" : ""}`}
                        onClick={() => setAttendance(k.id, workday, o.value)}
                      >
                        {o.label}
                      </button>
                    ))}
                  </span>
                  {rec?.status === "keldi" &&
                    (rec.checkOut ? (
                      <button type="button" className="cab-btn-sm" onClick={() => setCheckOut(k.id, workday, undefined)}>Bekor qilish</button>
                    ) : (
                      <button type="button" className="cab-btn-sm cab-btn-sm--ok" onClick={() => setCheckOut(k.id, workday, nowTime())}>
                        <Icon name="logout" size={16} /> Ketdi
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
