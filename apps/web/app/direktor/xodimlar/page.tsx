"use client";

import { useState, type FormEvent } from "react";
import { useDemo, groupName } from "@/lib/demo/store";
import { Card, Avatar, Badge, Dialog, Tabs } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate, todayIso } from "@/lib/demo/format";
import type { StaffPosition } from "@/lib/demo/types";

const POSITIONS: StaffPosition[] = ["tarbiyachi", "yordamchi tarbiyachi", "metodist", "hamshira", "oshpaz"];
type Filter = "all" | StaffPosition;

export default function StaffPage() {
  const { state, addStaff } = useDemo();
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState(false);
  const list = state.staff.filter((s) => filter === "all" || s.position === filter);

  const onAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = String(f.get("groupId"));
    addStaff({
      fullName: String(f.get("fullName")).trim(),
      position: String(f.get("position")) as StaffPosition,
      phone: String(f.get("phone")).trim(),
      groupId: g || null,
      hiredAt: todayIso(),
    }, { password: String(f.get("password") ?? "") || undefined });
    setOpen(false);
  };

  return (
    <>
      <Card>
        <div className="cab-toolbar">
          <Tabs<Filter>
            label="Lavozim bo‘yicha"
            value={filter}
            onChange={setFilter}
            options={[{ value: "all", label: `Barchasi (${state.staff.length})` }, ...POSITIONS.map((p) => ({ value: p as Filter, label: p[0].toUpperCase() + p.slice(1) }))]}
          />
          <button type="button" className="btn btn--primary cab-ml-auto" onClick={() => setOpen(true)}>
            <Icon name="plus" size={20} /> Xodim qo‘shish
          </button>
        </div>
        <div className="cab-table-wrap">
          <table className="cab-table">
            <thead>
              <tr><th>Xodim</th><th>Lavozim</th><th>Guruh</th><th>Telefon</th><th>Ishga kirgan</th></tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td><span className="cab-person"><Avatar name={s.fullName} /><b>{s.fullName}</b></span></td>
                  <td><Badge tone={s.position === "tarbiyachi" ? "violet" : s.position === "yordamchi tarbiyachi" ? "blue" : "gray"}>{s.position}</Badge></td>
                  <td>{s.groupId ? groupName(state, s.groupId) : "—"}</td>
                  <td><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="cab-phone"><Icon name="phone" size={16} />{s.phone}</a></td>
                  <td>{fmtDate(s.hiredAt)} {s.hiredAt.slice(0, 4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={open} title="Yangi xodim" onClose={() => setOpen(false)}>
        <form className="cab-form" onSubmit={onAdd}>
          <label className="field"><span className="login__label">F.I.Sh.</span><input name="fullName" required /></label>
          <div className="cab-form__row">
            <label className="field"><span className="login__label">Lavozim</span>
              <select name="position" className="cab-select cab-select--full" defaultValue="tarbiyachi">
                {POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label className="field"><span className="login__label">Guruh</span>
              <select name="groupId" className="cab-select cab-select--full" defaultValue="">
                <option value="">Guruhsiz</option>
                {state.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </label>
          </div>
          <label className="field"><span className="login__label">Telefon</span><input type="tel" name="phone" placeholder="+998 90 123 45 67" required /></label>
          <label className="field">
            <span className="login__label">Tizimga kirish paroli (ixtiyoriy)</span>
            <input type="text" name="password" minLength={6} placeholder="Kamida 6 belgi" autoComplete="off" />
            <small className="cab-muted">Tarbiyachi kabinetiga kirishi uchun to‘ldiring. Oshpaz kabi xodimlar uchun bo‘sh qoldiring.</small>
          </label>
          <button type="submit" className="btn btn--primary btn--lg btn--block">Saqlash</button>
        </form>
      </Dialog>
    </>
  );
}
