"use client";

import Link from "next/link";
import { useDemo, attendanceOn, groupName } from "@/lib/demo/store";
import { Card, Stat, Donut, LineChart, Progress, Avatar, Badge } from "@/components/cabinet/ui";
import { fmtDate, fmtMoney, lastWorkdays, weekdayShort, parseIso } from "@/lib/demo/format";
import type { WeekDay } from "@/lib/demo/types";
import { dayConflicts } from "@/lib/demo/allergens";

const DAYS: WeekDay[] = ["Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma"];

export default function DirectorDashboard() {
  const { state, workday, currentMonth } = useDemo();
  const total = state.children.length;
  const today = attendanceOn(state, workday);
  const came = [...today.values()].filter((a) => a.status === "keldi").length;
  const sick = [...today.values()].filter((a) => a.status === "kasal").length;
  const excused = [...today.values()].filter((a) => a.status === "sababli").length;
  const notMarked = total - today.size;
  const absent = total - came - sick - excused - notMarked;

  const monthPays = state.payments.filter((p) => p.month === currentMonth);
  const paidSum = monthPays.filter((p) => p.paidAt).reduce((a, p) => a + p.amount, 0);
  const expected = monthPays.reduce((a, p) => a + p.amount, 0);
  const unpaid = monthPays.filter((p) => !p.paidAt);

  const trend = lastWorkdays(10).map((d) => {
    const m = attendanceOn(state, d);
    const c = [...m.values()].filter((a) => a.status === "keldi").length;
    return { label: weekdayShort(d), value: total ? Math.round((c / total) * 100) : 0 };
  });

  const dayName = DAYS[parseIso(workday).getDay() - 1] ?? "Dushanba";
  const menu = state.menu[dayName];
  const todayConflicts = dayConflicts(state.children, state.menu, dayName);

  return (
    <div className="cab-grid">
      <div className="cab-stats">
        <Stat label="Jami bolalar" value={total} sub={`${state.groups.length} ta guruhda`} icon="children" color="#2F6BFF" />
        <Stat label={`Bugun keldi (${fmtDate(workday)})`} value={`${came} / ${total}`} sub={`${total ? Math.round((came / total) * 100) : 0}% davomat`} icon="attendance" color="#1FB97A" />
        <Stat label="Xodimlar" value={state.staff.length} sub={`${state.staff.filter((s) => s.position === "tarbiyachi").length} ta tarbiyachi`} icon="staff" color="#7B3FF2" />
        <Stat label="Shu oy tushum" value={fmtMoney(paidSum)} sub={`${expected ? Math.round((paidSum / expected) * 100) : 0}% yig‘ildi`} icon="payments" color="#FF8A2B" />
      </div>

      <Card title="Davomat dinamikasi (oxirgi 10 ish kuni)" className="cab-span-2">
        <LineChart data={trend} suffix="%" color="#2F6BFF" />
      </Card>

      <Card title="Bugungi holat">
        <Donut
          parts={[
            { label: "Keldi", value: came, color: "#1FB97A" },
            { label: "Kasal", value: sick, color: "#FF8A2B" },
            { label: "Sababli", value: excused, color: "#2F6BFF" },
            { label: "Kelmadi", value: absent, color: "#FF5A5F" },
            ...(notMarked > 0 ? [{ label: "Belgilanmagan", value: notMarked, color: "#C3CADB" }] : []),
          ]}
          center={<><b>{total ? Math.round((came / total) * 100) : 0}%</b><small>keldi</small></>}
        />
      </Card>

      <Card title="Guruhlar to‘liqligi" action={<Link href="/direktor/guruhlar" className="cab-link">Barchasi</Link>}>
        <ul className="cab-list">
          {state.groups.map((g) => {
            const n = state.children.filter((c) => c.groupId === g.id).length;
            const here = state.children.filter((c) => c.groupId === g.id && today.get(c.id)?.status === "keldi").length;
            return (
              <li key={g.id} className="cab-list__row">
                <span className="cab-gdot" style={{ background: g.color }} />
                <span className="cab-list__main">
                  <b>{g.name}</b>
                  <small>{g.ageRange} · bugun {here}/{n}</small>
                  <Progress value={(n / g.capacity) * 100} color={g.color} />
                </span>
                <span className="cab-list__num">{n}/{g.capacity}</span>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card title={`Qarzdorlar (${unpaid.length})`} action={<Link href="/direktor/tolovlar" className="cab-link">To‘lovlar</Link>}>
        <ul className="cab-list">
          {unpaid.slice(0, 6).map((p) => {
            const c = state.children.find((x) => x.id === p.childId);
            if (!c) return null;
            const name = `${c.firstName} ${c.lastName}`;
            return (
              <li key={p.id} className="cab-list__row">
                <Avatar name={name} color="#FF5A5F" />
                <span className="cab-list__main">
                  <b>{name}</b>
                  <small>{groupName(state, c.groupId)}</small>
                </span>
                <Badge tone="red">{fmtMoney(p.amount)}</Badge>
              </li>
            );
          })}
          {unpaid.length === 0 && <li className="cab-empty">Shu oy uchun qarzdorlik yo‘q.</li>}
        </ul>
      </Card>

      <Card title="So‘nggi e’lonlar" action={<Link href="/direktor/elonlar" className="cab-link">Yangi e’lon</Link>}>
        <ul className="cab-list">
          {state.announcements.slice(0, 3).map((a) => (
            <li key={a.id} className="cab-list__row cab-list__row--top">
              <span className="cab-list__main">
                <b>{a.title}</b>
                <small>{a.text}</small>
              </span>
              <Badge tone={a.audience === "hammaga" ? "violet" : "blue"}>{a.audience === "hammaga" ? "Hammaga" : groupName(state, a.audience)}</Badge>
            </li>
          ))}
        </ul>
      </Card>

      <Card title={`Bugungi menyu — ${dayName}`} action={<Link href="/direktor/menyu" className="cab-link">Tahrirlash</Link>}>
        <dl className="cab-meals">
          <div><dt>Nonushta</dt><dd>{menu.nonushta}</dd></div>
          <div><dt>Tushlik</dt><dd>{menu.tushlik}</dd></div>
          <div><dt>Poldnik</dt><dd>{menu.poldnik}</dd></div>
        </dl>
        {todayConflicts.length > 0 && (
          <Link href="/direktor/menyu" className="allergy-alert cab-mt">
            ⚠ Bugungi menyu {todayConflicts.length} ta bolaning allergiyasiga to‘g‘ri kelmaydi — batafsil
          </Link>
        )}
      </Card>

      <Card title="Kun tartibi" className="cab-span-2">
        <ol className="cab-timeline">
          {state.schedule.map((s) => (
            <li key={s.id}>
              <time>{s.time}</time>
              <span>{s.activity}</span>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
