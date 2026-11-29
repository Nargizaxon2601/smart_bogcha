"use client";

import { useState } from "react";
import { Card, Badge, Dialog } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate, fmtMoney, fmtMonth } from "@/lib/demo/format";
import type { Payment } from "@/lib/demo/types";
import { useParent } from "../useParent";

type Method = NonNullable<Payment["method"]>;
const METHODS: { value: Method; label: string; color: string }[] = [
  { value: "click", label: "Click", color: "#00A3FF" },
  { value: "payme", label: "Payme", color: "#33CCCC" },
  { value: "karta", label: "Bank kartasi", color: "#7B3FF2" },
];

export default function ParentPayments() {
  const { state, currentMonth, child, markPaid } = useParent();
  const list = state.payments.filter((p) => p.childId === child.id && p.month <= currentMonth).sort((a, b) => b.month.localeCompare(a.month));
  const due = list.filter((p) => !p.paidAt);
  const dueSum = due.reduce((a, p) => a + p.amount, 0);
  const [paying, setPaying] = useState<Payment | null>(null);
  const [method, setMethod] = useState<Method>("click");
  const [done, setDone] = useState<string | null>(null);

  return (
    <div className="cab-grid">
      <div className={`pay-hero cab-span-3 ${dueSum ? "pay-hero--due" : ""}`}>
        <div>
          <p className="pay-hero__label">{dueSum ? "To‘lanishi kerak" : "Qarzdorlik yo‘q"}</p>
          <p className="pay-hero__sum">{fmtMoney(dueSum)}</p>
          <p className="pay-hero__sub">Oylik to‘lov: {fmtMoney(child.monthlyFee)} · har oyning 10-sanasigacha</p>
        </div>
        {due[0] && (
          <button type="button" className="btn btn--white btn--lg" onClick={() => setPaying(due[due.length - 1])}>
            <Icon name="payments" size={22} /> {fmtMonth(due[due.length - 1].month)} uchun to‘lash
          </button>
        )}
      </div>

      {done && <p className="cab-ok cab-span-3" role="status"><Icon name="check" size={20} /> {done}</p>}

      <Card title="To‘lovlar tarixi" className="cab-span-3">
        <div className="cab-table-wrap">
          <table className="cab-table">
            <thead><tr><th>Oy</th><th>Summa</th><th>Holat</th><th>Usul</th><th><span className="sr-only">Amal</span></th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td><b>{fmtMonth(p.month)}</b></td>
                  <td>{fmtMoney(p.amount)}</td>
                  <td>{p.paidAt ? <Badge tone="green">To‘langan · {fmtDate(p.paidAt)}</Badge> : <Badge tone="red">To‘lanmagan</Badge>}</td>
                  <td className="cab-muted">{p.method ? METHODS.find((m) => m.value === p.method)?.label ?? p.method : "—"}</td>
                  <td className="cab-td-actions">
                    {!p.paidAt && <button type="button" className="cab-btn-sm cab-btn-sm--ok" onClick={() => setPaying(p)}>To‘lash</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!paying} title="To‘lov" onClose={() => setPaying(null)}>
        {paying && (
          <form
            className="cab-form"
            onSubmit={(e) => {
              e.preventDefault();
              markPaid(paying.id, method);
              setDone(`${fmtMonth(paying.month)} uchun ${fmtMoney(paying.amount)} to‘landi.`);
              setPaying(null);
            }}
          >
            <div className="pay-summary">
              <span>{child.firstName} {child.lastName} · {fmtMonth(paying.month)}</span>
              <b>{fmtMoney(paying.amount)}</b>
            </div>
            <fieldset className="pay-methods">
              <legend className="login__label">To‘lov usuli</legend>
              {METHODS.map((m) => (
                <label key={m.value} className={`pay-method ${method === m.value ? "pay-method--on" : ""}`} style={method === m.value ? { borderColor: m.color } : undefined}>
                  <input type="radio" name="method" value={m.value} checked={method === m.value} onChange={() => setMethod(m.value)} />
                  <span className="pay-method__logo" style={{ background: m.color }}>{m.label[0]}</span>
                  {m.label}
                </label>
              ))}
            </fieldset>
            <p className="login__note">Namuna rejimi: haqiqiy pul o‘tkazilmaydi. To‘lov tizimi (Click/Payme) backend bilan ulanadi.</p>
            <button type="submit" className="btn btn--primary btn--lg btn--block">{fmtMoney(paying.amount)} to‘lash</button>
          </form>
        )}
      </Dialog>
    </div>
  );
}
