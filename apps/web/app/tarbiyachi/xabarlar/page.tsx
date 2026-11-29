"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Card, Avatar } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate, todayIso } from "@/lib/demo/format";
import { useTeacher } from "../useTeacher";

const time = (iso: string) => {
  const d = new Date(iso);
  const hm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  return iso.slice(0, 10) === todayIso() ? hm : `${fmtDate(iso.slice(0, 10))}, ${hm}`;
};

export default function TeacherMessages() {
  const { state, group, kids, sendMessage, markRead } = useTeacher();
  const ids = new Set(kids.map((k) => k.id));
  const msgs = state.messages.filter((m) => ids.has(m.childId));

  // Oxirgi xabar bo‘yicha saralangan suhbatlar; xabarsiz ota-onalar oxirida
  const lastAt = (cid: string) => msgs.filter((m) => m.childId === cid).reduce((a, m) => (m.at > a ? m.at : a), "");
  const threads = [...kids].sort((a, b) => lastAt(b.id).localeCompare(lastAt(a.id)));

  const [active, setActive] = useState<string>(threads[0]?.id ?? "");
  const [text, setText] = useState("");
  const [mobileChat, setMobileChat] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const conv = msgs.filter((m) => m.childId === active).sort((a, b) => a.at.localeCompare(b.at));
  const child = kids.find((k) => k.id === active);
  const unreadIn = (cid: string) => msgs.filter((m) => m.childId === cid && m.from !== "tarbiyachi" && !m.read).length;

  useEffect(() => {
    if (active && unreadIn(active) > 0) markRead(active, "tarbiyachi");
    endRef.current?.scrollIntoView({ block: "end" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, conv.length]);

  const onSend = (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || !active) return;
    sendMessage(active, "tarbiyachi", t);
    setText("");
  };

  return (
    <div className={`cab-chat ${mobileChat ? "cab-chat--open" : ""}`}>
      <Card title="Ota-onalar" className="cab-chat__list">
        <ul className="cab-pick">
          {threads.map((k) => {
            const last = msgs.filter((m) => m.childId === k.id).sort((a, b) => b.at.localeCompare(a.at))[0];
            const n = unreadIn(k.id);
            return (
              <li key={k.id}>
                <button type="button" className={`cab-pick__btn cab-pick__btn--tall ${k.id === active ? "cab-pick__btn--on" : ""}`} onClick={() => { setActive(k.id); setMobileChat(true); }}>
                  <Avatar name={k.parentName} color={group.color} size={40} />
                  <span className="cab-list__main">
                    <b>{k.parentName}</b>
                    <small>{k.firstName}ning ota-onasi{last ? ` · ${last.text}` : ""}</small>
                  </span>
                  {n > 0 && <span className="cab-nav__badge">{n}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className="cab-chat__main">
        {child ? (
          <>
            <div className="cab-chat__head">
              <button type="button" className="cab-iconbtn cab-only-mobile" onClick={() => setMobileChat(false)} aria-label="Ro‘yxatga qaytish">
                <Icon name="chevronLeft" />
              </button>
              <Avatar name={child.parentName} color={group.color} size={44} />
              <span className="cab-list__main">
                <b>{child.parentName}</b>
                <small>{child.firstName} {child.lastName} · <a href={`tel:${child.parentPhone.replace(/\s/g, "")}`}>{child.parentPhone}</a></small>
              </span>
            </div>
            <div className="cab-chat__msgs" aria-live="polite">
              {conv.length === 0 && <p className="cab-empty">Hali xabar yo‘q. Birinchi bo‘lib yozing.</p>}
              {conv.map((m) => (
                <div key={m.id} className={`cab-bubble ${m.from === "tarbiyachi" ? "cab-bubble--me" : ""}`}>
                  <p>{m.text}</p>
                  <time>{time(m.at)}{m.from === "tarbiyachi" && (m.read ? " · o‘qildi" : "")}</time>
                </div>
              ))}
              <div ref={endRef} />
            </div>
            <form className="cab-chat__form" onSubmit={onSend}>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Xabar yozing…" aria-label="Xabar matni" maxLength={500} />
              <button type="submit" className="btn btn--primary" disabled={!text.trim()} aria-label="Yuborish">
                <Icon name="send" size={20} />
              </button>
            </form>
          </>
        ) : (
          <p className="cab-empty">Suhbatni tanlang.</p>
        )}
      </Card>
    </div>
  );
}
