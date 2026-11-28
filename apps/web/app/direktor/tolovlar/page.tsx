"use client";

import { useMemo, useState } from "react";
import { useDemo, groupName } from "@/lib/demo/store";
import { Card, Stat, Badge, Avatar, BarChart, Tabs, Empty } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate, fmtMoney, fmtMonth, fmtMonthShort, prevMonthKeys } from "@/lib/demo/format";
import type { Child, Payment } from "@/lib/demo/types";

type Filter = "all" | "paid" | "unpaid";
type Method = NonNullable<Payment["method"]>;
const METHODS: { value: Method; label: string }[] = [
  { value: "click", label: "Click" },
  { value: "payme", label: "Payme" },
  { value: "karta", label: "Karta" },
  { value: "naqd", label: "Naqd" },
];

export default function PaymentsPage() {
  const { state, currentMonth, markPaid } = useDemo();
  const months = prevMonthKeys(6);
  const [month, setMonth] = useState(currentMonth);
  const [filter, setFilter] = useState<Filter>("unpaid");
  const [group, setGroup] = useState("all");
  const [paying, setPaying] = useState<string | null>(null);
  const [method, setMethod] = useState<Method>("click");

  const rows = useMemo(() => {
    return state.payments
      .filter((p) => p.month === month)
      .map((p) => ({ p, c: state.children.find((c) => c.id === p.childId) }))
      .filter((r): r is { p: Payment; c: Child } => !!r.c)
      .filter((r) => group === "all" || r.c.groupId === group)
      .filter((r) => (filter === "all" ? true : filter === "paid" ? !!r.p.paidAt : !r.p.paidAt))
      .sort((a, b) => a.c.firstName.localeCompare(b.c.firstName));
  }, [state, month, filter, group]);

  const monthAll = state.payments.filter((p) => p.month === month);
  const paid = monthAll.filter((p) => p.paidAt);
  const paidSum = paid.reduce((a, p) => a + p.amount, 0);
  const expected = monthAll.reduce((a, p) => a + p.amount, 0);

  const totalDebt = state.payments.filter((p) => !p.paidAt).reduce((a, p) => a + p.amount, 0);

  const chart = months.map((m) => {
    const ps = state.payments.filter((p) => p.month === m);
    const s = ps.filter((p) => p.paidAt).reduce((a, p) => a + p.amount, 0);
    return { label: fmtMonthShort(m), value: Math.round(s / 1_000_000) };
  });

  return (
    <div className="cab-grid">
      <div className="cab-stats cab-span-3">
        <Stat label={`${fmtMonth(month)} — yig‘ildi`} value={fmtMoney(paidSum)} sub={`${paid.length} / ${monthAll.length} ta bola`} icon="payments" color="#1FB97A" />
        <Stat label="Kutilmoqda" value={fmtMoney(expected - paidSum)} sub={`${monthAll.length - paid.length} ta to‘lanmagan`} icon="clock" color="#FF8A2B" />
        <Stat label="Umumiy qarzdorlik" value={fmtMoney(totalDebt)} sub="barcha oylar bo‘yicha" icon="payments" color="#FF5A5F" />
      </div>

      <Card title="Oylik tushum (mln so‘m)" className="cab-span-3">
        <BarChart data={chart} color="#7B3FF2" height={170} />
      </Card>

      <Card className="cab-span-3">
        <div className="cab-toolbar">
          <select className="cab-select" value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Oy">
            {months.slice().reverse().map((m) => <option key={m} value={m}>{fmtMonth(m)}</option>)}
          </select>
          <select className="cab-select" value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Guruh">
            <option value="all">Barcha guruhlar</option>
            {state.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <Tabs<Filter> label="Holat" value={filter} onChange={setFilter} options={[{ value: "unpaid", label: "To‘lanmagan" }, { value: "paid", label: "To‘langan" }, { value: "all", label: "Barchasi" }]} />
        </div>

        <div className="cab-table-wrap">
          <table className="cab-table">
            <thead><tr><th>Bola</th><th>Guruh</th><th>Summa</th><th>Holat</th><th>Amal</th></tr></thead>
            <tbody>
              {rows.map(({ p, c }) => {
                const name = `${c.firstName} ${c.lastName}`;
                return (
                  <tr key={p.id}>
                    <td><span className="cab-person"><Avatar name={name} /><span><b>{name}</b><small>{c.parentName}</small></span></span></td>
                    <td>{groupName(state, c.groupId)}</td>
                    <td><b>{fmtMoney(p.amount)}</b></td>
                    <td>{p.paidAt ? <Badge tone="green">{fmtDate(p.paidAt)} · {p.method}</Badge> : <Badge tone="red">To‘lanmagan</Badge>}</td>
                    <td className="cab-td-actions">
                      {p.paidAt ? (
                        <span className="cab-muted"><Icon name="check" size={18} /></span>
                      ) : paying === p.id ? (
                        <span className="cab-confirm">
                          <select className="cab-select cab-select--sm" value={method} onChange={(e) => setMethod(e.target.value as Method)} aria-label="To‘lov usuli">
                            {METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                          </select>
                          <button type="button" className="cab-btn-sm cab-btn-sm--ok" onClick={() => { markPaid(p.id, method); setPaying(null); }}>Tasdiqlash</button>
                          <button type="button" className="cab-btn-sm" onClick={() => setPaying(null)}>Bekor</button>
                        </span>
                      ) : (
                        <button type="button" className="cab-btn-sm cab-btn-sm--ok" onClick={() => setPaying(p.id)}>To‘landi deb belgilash</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && <Empty>Bu filtr bo‘yicha yozuv yo‘q.</Empty>}
        </div>
      </Card>
    </div>
  );
}
