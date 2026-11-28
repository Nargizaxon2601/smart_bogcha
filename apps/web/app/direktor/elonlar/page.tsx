"use client";

import { useState, type FormEvent } from "react";
import { useDemo, groupName } from "@/lib/demo/store";
import { Card, Badge, Empty } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate } from "@/lib/demo/format";

export default function AnnouncementsPage() {
  const { state, addAnnouncement, removeAnnouncement } = useDemo();
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [audience, setAudience] = useState("hammaga");
  const [sent, setSent] = useState(false);

  const reach = audience === "hammaga" ? state.children.length : state.children.filter((c) => c.groupId === audience).length;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !text.trim()) return;
    addAnnouncement({ title: title.trim(), text: text.trim(), audience });
    setTitle("");
    setText("");
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <div className="cab-grid">
      <Card title="Yangi e’lon" className="cab-span-2">
        <form className="cab-form" onSubmit={onSubmit}>
          <label className="field"><span className="login__label">Sarlavha</span><input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} required /></label>
          <label className="field"><span className="login__label">Matn</span>
            <textarea className="cab-textarea" value={text} onChange={(e) => setText(e.target.value)} rows={5} maxLength={600} required />
            <small className="cab-muted">{text.length}/600</small>
          </label>
          <label className="field"><span className="login__label">Kimga</span>
            <select className="cab-select cab-select--full" value={audience} onChange={(e) => setAudience(e.target.value)}>
              <option value="hammaga">Barcha ota-onalarga</option>
              {state.groups.map((g) => <option key={g.id} value={g.id}>{g.name} guruhi ota-onalariga</option>)}
            </select>
          </label>
          <div className="cab-confirm">
            <button type="submit" className="btn btn--primary btn--lg"><Icon name="send" size={20} /> Yuborish</button>
            <span className="cab-muted">{reach} ta oilaga yetib boradi</span>
            {sent && <span className="cab-ok" role="status"><Icon name="check" size={18} /> Yuborildi</span>}
          </div>
        </form>
      </Card>

      <Card title="Ota-ona telefonida shunday ko‘rinadi">
        <div className="cab-phone-preview">
          <div className="cab-phone-preview__msg">
            <small>Smart Bog‘cha · hozir</small>
            <b>{title || "E’lon sarlavhasi"}</b>
            <p>{text || "E’lon matni shu yerda ko‘rinadi."}</p>
          </div>
        </div>
      </Card>

      <Card title={`Yuborilgan e’lonlar (${state.announcements.length})`} className="cab-span-3">
        <ul className="cab-list">
          {state.announcements.map((a) => (
            <li key={a.id} className="cab-list__row cab-list__row--top">
              <span className="cab-list__main">
                <b>{a.title}</b>
                <small>{a.text}</small>
                <small className="cab-muted">{fmtDate(a.createdAt.slice(0, 10))}</small>
              </span>
              <Badge tone={a.audience === "hammaga" ? "violet" : "blue"}>{a.audience === "hammaga" ? "Hammaga" : groupName(state, a.audience)}</Badge>
              <button type="button" className="cab-iconbtn cab-iconbtn--sm" aria-label={`“${a.title}” e’lonini o‘chirish`} onClick={() => removeAnnouncement(a.id)}>
                <Icon name="trash" size={18} />
              </button>
            </li>
          ))}
        </ul>
        {state.announcements.length === 0 && <Empty>Hali e’lon yuborilmagan.</Empty>}
      </Card>
    </div>
  );
}
