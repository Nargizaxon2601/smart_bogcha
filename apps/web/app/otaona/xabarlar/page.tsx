"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Card, Avatar } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate, todayIso } from "@/lib/demo/format";
import { useParent } from "../useParent";

const time = (iso: string) => {
  const d = new Date(iso);
  const hm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  return iso.slice(0, 10) === todayIso() ? hm : `${fmtDate(iso.slice(0, 10))}, ${hm}`;
};

const QUICK = ["Bugun ertaroq olib ketaman", "Ertaga kelmaydi", "Rahmat!", "Qo‘ng‘iroq qila olasizmi?"];

export default function ParentMessages() {
  const { state, child, group, teacher, sendMessage, markRead } = useParent();
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const conv = state.messages.filter((m) => m.childId === child.id).sort((a, b) => a.at.localeCompare(b.at));
  const unread = conv.filter((m) => m.from !== "ota-ona" && !m.read).length;

  useEffect(() => {
    if (unread > 0) markRead(child.id, "ota-ona");
    endRef.current?.scrollIntoView({ block: "end" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conv.length]);

  const send = (t: string) => {
    const v = t.trim();
    if (!v) return;
    sendMessage(child.id, "ota-ona", v);
    setText("");
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(text);
  };

  return (
    <div className="cab-chat cab-chat--single">
      <Card className="cab-chat__main">
        <div className="cab-chat__head">
          <Avatar name={teacher?.fullName ?? "Tarbiyachi"} color={group.color} size={44} />
          <span className="cab-list__main">
            <b>{teacher?.fullName ?? "Tarbiyachi"}</b>
            <small>
              {group.name} guruhi tarbiyachisi
              {teacher && <> · <a href={`tel:${teacher.phone.replace(/\s/g, "")}`}>{teacher.phone}</a></>}
            </small>
          </span>
        </div>
        <div className="cab-chat__msgs" aria-live="polite">
          {conv.length === 0 && <p className="cab-empty">Hali xabar yo‘q. Savolingizni yozing.</p>}
          {conv.map((m) => (
            <div key={m.id} className={`cab-bubble ${m.from === "ota-ona" ? "cab-bubble--me" : ""}`}>
              {m.from === "direktor" && <small className="cab-bubble__from">Direktor</small>}
              <p>{m.text}</p>
              <time>{time(m.at)}{m.from === "ota-ona" && (m.read ? " · o‘qildi" : "")}</time>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <div className="cab-quick">
          {QUICK.map((q) => (
            <button key={q} type="button" className="cab-chipbtn" onClick={() => send(q)}>{q}</button>
          ))}
        </div>
        <form className="cab-chat__form" onSubmit={onSubmit}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Tarbiyachiga yozing…" aria-label="Xabar matni" maxLength={500} />
          <button type="submit" className="btn btn--primary" disabled={!text.trim()} aria-label="Yuborish">
            <Icon name="send" size={20} />
          </button>
        </form>
      </Card>
    </div>
  );
}
