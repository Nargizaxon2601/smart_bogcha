"use client";

import { useState, type FormEvent } from "react";
import { useDemo, attendanceOn } from "@/lib/demo/store";
import { Card, Progress, Dialog, Avatar } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";

const PALETTE = ["#FFB020", "#E0469C", "#FF5A5F", "#2F6BFF", "#1FB97A", "#7B3FF2", "#00A3BF"];

export default function GroupsPage() {
  const { state, workday, addGroup, updateGroup } = useDemo();
  const [open, setOpen] = useState(false);
  const today = attendanceOn(state, workday);
  const teachers = state.staff.filter((s) => s.position === "tarbiyachi");

  const onAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = String(f.get("teacherId"));
    addGroup({
      name: String(f.get("name")).trim(),
      ageRange: String(f.get("ageRange")).trim(),
      room: String(f.get("room")).trim(),
      capacity: Number(f.get("capacity")) || 20,
      teacherId: t || null,
      color: String(f.get("color")),
    });
    setOpen(false);
  };

  return (
    <>
      <div className="cab-toolbar cab-toolbar--plain">
        <span className="cab-muted">{state.groups.length} ta guruh · {state.children.length} ta bola</span>
        <button type="button" className="btn btn--primary cab-ml-auto" onClick={() => setOpen(true)}>
          <Icon name="plus" size={20} /> Guruh qo‘shish
        </button>
      </div>

      <div className="cab-cards">
        {state.groups.map((g) => {
          const kids = state.children.filter((c) => c.groupId === g.id);
          const girls = kids.filter((c) => c.gender === "qiz").length;
          const here = kids.filter((c) => today.get(c.id)?.status === "keldi").length;
          const helpers = state.staff.filter((s) => s.groupId === g.id && s.position !== "tarbiyachi");
          return (
            <Card key={g.id} className="cab-group">
              <div className="cab-group__band" style={{ background: g.color }} />
              <div className="cab-group__head">
                <div>
                  <h2 className="cab-group__name">{g.name}</h2>
                  <p className="cab-muted">{g.ageRange} · {g.room}</p>
                </div>
                <span className="cab-group__count" style={{ color: g.color }}>{kids.length}<small>/{g.capacity}</small></span>
              </div>
              <Progress value={(kids.length / g.capacity) * 100} color={g.color} />
              <div className="cab-group__facts">
                <span><b>{here}</b> bugun keldi</span>
                <span><b>{kids.length - girls}</b> o‘g‘il</span>
                <span><b>{girls}</b> qiz</span>
              </div>
              <label className="field">
                <span className="login__label">Tarbiyachi</span>
                <select className="cab-select cab-select--full" value={g.teacherId ?? ""} onChange={(e) => updateGroup(g.id, { teacherId: e.target.value || null })}>
                  <option value="">Biriktirilmagan</option>
                  {teachers.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}
                </select>
              </label>
              {helpers.length > 0 && (
                <div className="cab-group__helpers">
                  {helpers.map((h) => (
                    <span key={h.id} className="cab-person cab-person--sm">
                      <Avatar name={h.fullName} color={g.color} size={30} />
                      <span><b>{h.fullName}</b><small>{h.position}</small></span>
                    </span>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <Dialog open={open} title="Yangi guruh" onClose={() => setOpen(false)}>
        <form className="cab-form" onSubmit={onAdd}>
          <label className="field"><span className="login__label">Guruh nomi</span><input name="name" placeholder="Masalan: Chittak" required /></label>
          <div className="cab-form__row">
            <label className="field"><span className="login__label">Yosh oralig‘i</span><input name="ageRange" placeholder="4–5 yosh" required /></label>
            <label className="field"><span className="login__label">Xona</span><input name="room" placeholder="104-xona" required /></label>
          </div>
          <div className="cab-form__row">
            <label className="field"><span className="login__label">Sig‘imi</span><input type="number" name="capacity" min={1} max={40} defaultValue={20} required /></label>
            <label className="field"><span className="login__label">Tarbiyachi</span>
              <select name="teacherId" className="cab-select cab-select--full" defaultValue="">
                <option value="">Keyinroq</option>
                {teachers.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}
              </select>
            </label>
          </div>
          <fieldset className="cab-colors">
            <legend className="login__label">Rangi</legend>
            {PALETTE.map((c, i) => (
              <label key={c} className="cab-color" style={{ background: c }}>
                <input type="radio" name="color" value={c} defaultChecked={i === 5} aria-label={c} />
              </label>
            ))}
          </fieldset>
          <button type="submit" className="btn btn--primary btn--lg btn--block">Saqlash</button>
        </form>
      </Dialog>
    </>
  );
}
