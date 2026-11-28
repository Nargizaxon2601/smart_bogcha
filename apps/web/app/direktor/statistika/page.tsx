"use client";

import { useDemo, attendanceOn } from "@/lib/demo/store";
import { Card, BarChart, Donut, Progress } from "@/components/cabinet/ui";
import { ageYears, lastWorkdays, prevMonthKeys, fmtMonthShort } from "@/lib/demo/format";

export default function StatsPage() {
  const { state } = useDemo();
  const days = lastWorkdays(10);
  const maps = days.map((d) => attendanceOn(state, d));

  const byGroup = state.groups.map((g) => {
    const kids = state.children.filter((c) => c.groupId === g.id);
    const cameTotal = maps.reduce((a, m) => a + kids.filter((c) => m.get(c.id)?.status === "keldi").length, 0);
    const pct = kids.length ? Math.round((cameTotal / (kids.length * days.length)) * 100) : 0;
    return { g, pct, kids: kids.length };
  });

  const girls = state.children.filter((c) => c.gender === "qiz").length;
  const boys = state.children.length - girls;

  const ages = new Map<number, number>();
  for (const c of state.children) {
    const a = ageYears(c.birthDate);
    ages.set(a, (ages.get(a) ?? 0) + 1);
  }
  const ageData = [...ages.entries()].sort((a, b) => a[0] - b[0]).map(([a, n]) => ({ label: `${a} yosh`, value: n }));

  const sickByDay = days.map((d, i) => ({ label: d.slice(8), value: [...maps[i].values()].filter((a) => a.status === "kasal").length }));

  const months = prevMonthKeys(6);
  const collection = months.map((m) => {
    const ps = state.payments.filter((p) => p.month === m);
    return { label: fmtMonthShort(m), value: ps.length ? Math.round((ps.filter((p) => p.paidAt).length / ps.length) * 100) : 0 };
  });

  const positions = new Map<string, number>();
  for (const s of state.staff) positions.set(s.position, (positions.get(s.position) ?? 0) + 1);
  const posColors = ["#7B3FF2", "#2F6BFF", "#1FB97A", "#FF8A2B", "#E0469C", "#00A3BF"];

  return (
    <div className="cab-grid">
      <Card title="Guruhlar bo‘yicha o‘rtacha davomat (10 ish kuni)" className="cab-span-2">
        <ul className="cab-list">
          {byGroup.map(({ g, pct, kids }) => (
            <li key={g.id} className="cab-list__row">
              <span className="cab-gdot" style={{ background: g.color }} />
              <span className="cab-list__main">
                <b>{g.name}</b>
                <small>{kids} ta bola</small>
                <Progress value={pct} color={g.color} />
              </span>
              <span className="cab-list__num">{pct}%</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Jinsi bo‘yicha">
        <Donut parts={[{ label: "O‘g‘il bolalar", value: boys, color: "#2F6BFF" }, { label: "Qiz bolalar", value: girls, color: "#E0469C" }]} center={<><b>{state.children.length}</b><small>bola</small></>} />
      </Card>

      <Card title="Yosh bo‘yicha taqsimot">
        <BarChart data={ageData} color="#1FB97A" />
      </Card>

      <Card title="Kasallik holatlari (kunlar bo‘yicha)">
        <BarChart data={sickByDay} color="#FF8A2B" />
      </Card>

      <Card title="Xodimlar tarkibi">
        <Donut parts={[...positions.entries()].map(([p, n], i) => ({ label: p, value: n, color: posColors[i % posColors.length] }))} center={<><b>{state.staff.length}</b><small>xodim</small></>} />
      </Card>

      <Card title="To‘lov qilganlar ulushi oylar bo‘yicha (%)" className="cab-span-3">
        <BarChart data={collection} color="#7B3FF2" suffix="%" />
      </Card>
    </div>
  );
}
