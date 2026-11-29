"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useDemo, attendanceOn, groupName } from "@/lib/demo/store";
import { Card, Avatar, Badge, Dialog, Empty } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { ageYears, fmtMoney, todayIso } from "@/lib/demo/format";
import type { AttendanceStatus, Gender } from "@/lib/demo/types";

const STATUS: Record<AttendanceStatus, { label: string; tone: "green" | "orange" | "blue" | "red" }> = {
  keldi: { label: "Keldi", tone: "green" },
  kasal: { label: "Kasal", tone: "orange" },
  sababli: { label: "Sababli", tone: "blue" },
  kelmadi: { label: "Kelmadi", tone: "red" },
};

export default function ChildrenPage() {
  const { state, workday, currentMonth, addChild, removeChild } = useDemo();
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("all");
  const [open, setOpen] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const today = attendanceOn(state, workday);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return state.children
      .filter((c) => (group === "all" ? true : c.groupId === group))
      .filter((c) => !s || `${c.firstName} ${c.lastName} ${c.parentName} ${c.parentPhone}`.toLowerCase().includes(s))
      .sort((a, b) => a.firstName.localeCompare(b.firstName));
  }, [state.children, q, group]);

  const onAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const groupId = String(f.get("groupId"));
    addChild({
      firstName: String(f.get("firstName")).trim(),
      lastName: String(f.get("lastName")).trim(),
      birthDate: String(f.get("birthDate")),
      gender: String(f.get("gender")) as Gender,
      groupId,
      parentName: String(f.get("parentName")).trim(),
      parentPhone: String(f.get("parentPhone")).trim(),
      enrolledAt: todayIso(),
      monthlyFee: Number(f.get("monthlyFee")) || 0,
    }, { parentPassword: String(f.get("parentPassword") ?? "") || undefined });
    setOpen(false);
  };

  return (
    <>
      <Card>
        <div className="cab-toolbar">
          <label className="cab-input cab-input--search">
            <Icon name="search" size={18} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ism, ota-ona yoki telefon" aria-label="Bolalarni qidirish" />
          </label>
          <select className="cab-select" value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Guruh bo‘yicha saralash">
            <option value="all">Barcha guruhlar</option>
            {state.groups.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
          <span className="cab-muted">{list.length} ta bola</span>
          <button type="button" className="btn btn--primary cab-ml-auto" onClick={() => setOpen(true)}>
            <Icon name="plus" size={20} /> Bola qo‘shish
          </button>
        </div>

        <div className="cab-table-wrap">
          <table className="cab-table">
            <thead>
              <tr>
                <th>Bola</th>
                <th>Yoshi</th>
                <th>Guruh</th>
                <th>Ota-ona</th>
                <th>Bugun</th>
                <th>Shu oy to‘lov</th>
                <th><span className="sr-only">Amallar</span></th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => {
                const name = `${c.firstName} ${c.lastName}`;
                const g = state.groups.find((x) => x.id === c.groupId);
                const st = today.get(c.id);
                const pay = state.payments.find((p) => p.childId === c.id && p.month === currentMonth);
                return (
                  <tr key={c.id}>
                    <td>
                      <span className="cab-person">
                        <Avatar name={name} color={g?.color} />
                        <span>
                          <b>{name}</b>
                          <small>{c.gender === "qiz" ? "Qiz" : "O‘g‘il"}</small>
                        </span>
                      </span>
                    </td>
                    <td>{ageYears(c.birthDate)} yosh</td>
                    <td><span className="cab-chip" style={{ background: `${g?.color}22`, color: g?.color }}>{groupName(state, c.groupId)}</span></td>
                    <td>
                      <span className="cab-stack">
                        <span>{c.parentName}</span>
                        <a className="cab-muted" href={`tel:${c.parentPhone.replace(/\s/g, "")}`}>{c.parentPhone}</a>
                      </span>
                    </td>
                    <td>{st ? <Badge tone={STATUS[st.status].tone}>{STATUS[st.status].label}{st.checkIn ? ` ${st.checkIn}` : ""}</Badge> : <Badge tone="gray">Belgilanmagan</Badge>}</td>
                    <td>{pay?.paidAt ? <Badge tone="green">To‘langan</Badge> : <Badge tone="red">{fmtMoney(c.monthlyFee)}</Badge>}</td>
                    <td className="cab-td-actions">
                      {confirmId === c.id ? (
                        <span className="cab-confirm">
                          O‘chirilsinmi?
                          <button type="button" className="cab-btn-sm cab-btn-sm--danger" onClick={() => { removeChild(c.id); setConfirmId(null); }}>Ha</button>
                          <button type="button" className="cab-btn-sm" onClick={() => setConfirmId(null)}>Yo‘q</button>
                        </span>
                      ) : (
                        <button type="button" className="cab-iconbtn cab-iconbtn--sm" aria-label={`${name}ni ro‘yxatdan o‘chirish`} onClick={() => setConfirmId(c.id)}>
                          <Icon name="trash" size={18} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {list.length === 0 && <Empty>Hech narsa topilmadi.</Empty>}
        </div>
      </Card>

      <Dialog open={open} title="Yangi bola qo‘shish" onClose={() => setOpen(false)}>
        <form className="cab-form" onSubmit={onAdd}>
          <div className="cab-form__row">
            <label className="field"><span className="login__label">Ismi</span><input name="firstName" required /></label>
            <label className="field"><span className="login__label">Familiyasi</span><input name="lastName" required /></label>
          </div>
          <div className="cab-form__row">
            <label className="field"><span className="login__label">Tug‘ilgan sana</span><input type="date" name="birthDate" required /></label>
            <label className="field"><span className="login__label">Jinsi</span>
              <select name="gender" className="cab-select cab-select--full" defaultValue="o'g'il">
                <option value="o'g'il">O‘g‘il</option>
                <option value="qiz">Qiz</option>
              </select>
            </label>
          </div>
          <div className="cab-form__row">
            <label className="field"><span className="login__label">Guruh</span>
              <select name="groupId" className="cab-select cab-select--full" required defaultValue={state.groups[0]?.id}>
                {state.groups.map((g) => <option key={g.id} value={g.id}>{g.name} ({g.ageRange})</option>)}
              </select>
            </label>
            <label className="field"><span className="login__label">Oylik to‘lov (so‘m)</span><input type="number" name="monthlyFee" min={0} step={10000} defaultValue={600000} required /></label>
          </div>
          <label className="field"><span className="login__label">Ota-ona F.I.Sh.</span><input name="parentName" required /></label>
          <label className="field"><span className="login__label">Ota-ona telefoni</span><input type="tel" name="parentPhone" placeholder="+998 90 123 45 67" required /></label>
          <label className="field">
            <span className="login__label">Ota-ona uchun boshlang‘ich parol</span>
            <input type="text" name="parentPassword" minLength={6} placeholder="Kamida 6 belgi" autoComplete="off" />
            <small className="cab-muted">Ota-ona shu telefon va parol bilan kiradi. Ota-ona tizimda allaqachon bo‘lsa (boshqa farzandi orqali), bo‘sh qoldiring.</small>
          </label>
          <button type="submit" className="btn btn--primary btn--lg btn--block">Saqlash</button>
        </form>
      </Dialog>
    </>
  );
}
