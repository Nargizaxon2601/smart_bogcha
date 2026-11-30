"use client";

import { useState } from "react";
import Link from "next/link";
import { attendanceOn } from "@/lib/demo/store";
import { Card, Avatar } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { MoodFace } from "@/components/cabinet/MoodFace";
import { ageYears, fmtDate, lastWorkdays, weekdayShort } from "@/lib/demo/format";
import type { AttendanceStatus } from "@/lib/demo/types";
import { useTeacher } from "../useTeacher";
import { AllergyBadges, AllergyEditor } from "@/components/cabinet/Allergy";
import { Dialog } from "@/components/cabinet/ui";
import { hasAllergy } from "@/lib/demo/allergens";

const DOT: Record<AttendanceStatus, string> = { keldi: "#1FB97A", kasal: "#FF8A2B", sababli: "#2F6BFF", kelmadi: "#FF5A5F" };

export default function MyGroupPage() {
  const { state, group, kids, setAllergies } = useTeacher();
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<string | null>(null);
  const editing = kids.find((k) => k.id === edit);
  const days = lastWorkdays(5);
  const maps = days.map((d) => attendanceOn(state, d));
  const s = q.trim().toLowerCase();
  const list = kids.filter((k) => !s || `${k.firstName} ${k.lastName} ${k.parentName}`.toLowerCase().includes(s));

  return (
    <>
      <div className="cab-toolbar cab-toolbar--plain">
        <label className="cab-input cab-input--search">
          <Icon name="search" size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Bola yoki ota-ona ismi" aria-label="Qidirish" />
        </label>
        <span className="cab-muted">{group.name} · {group.ageRange} · {group.room} · {kids.length} ta bola</span>
        <span className="cab-legend cab-legend--row cab-ml-auto" aria-hidden="true">
          {(Object.keys(DOT) as AttendanceStatus[]).map((k) => (
            <span key={k}><span className="cab-legend__dot" style={{ background: DOT[k] }} />{k}</span>
          ))}
        </span>
      </div>

      <div className="cab-cards">
        {list.map((k) => {
          const name = `${k.firstName} ${k.lastName}`;
          const lastReport = state.reports.filter((r) => r.childId === k.id).sort((a, b) => b.date.localeCompare(a.date))[0];
          return (
            <Card key={k.id} className="cab-kidcard">
              <div className="cab-kidcard__head">
                <Avatar name={name} color={group.color} size={52} />
                <span className="cab-list__main">
                  <b>{name}</b>
                  <small>{ageYears(k.birthDate)} yosh · {k.gender === "qiz" ? "qiz" : "o‘g‘il"}</small>
                </span>
                {lastReport && <MoodFace mood={lastReport.mood} size={32} />}
              </div>
              {hasAllergy(k) ? (
                <div className="allergy-box">
                  <span>⚠ Allergiya:</span>
                  <AllergyBadges child={k} />
                  {k.allergyNote && <small>{k.allergyNote}</small>}
                  <button type="button" className="cab-btn-sm" onClick={() => setEdit(k.id)}>Tahrirlash</button>
                </div>
              ) : (
                <button type="button" className="cab-btn-sm allergy-add" onClick={() => setEdit(k.id)}>+ Allergiya qo‘shish</button>
              )}
              <div className="cab-week" aria-label="Oxirgi 5 kun davomati">
                {days.map((d, i) => {
                  const st = maps[i].get(k.id)?.status;
                  return (
                    <span key={d} className="cab-week__day" title={`${fmtDate(d)}: ${st ?? "belgilanmagan"}`}>
                      <span className="cab-week__dot" style={{ background: st ? DOT[st] : "#DDE2EE" }} />
                      <small>{weekdayShort(d)}</small>
                    </span>
                  );
                })}
              </div>
              <div className="cab-kidcard__parent">
                <span className="cab-list__main">
                  <b>{k.parentName}</b>
                  <small>{k.parentPhone}</small>
                </span>
                <a className="cab-iconbtn cab-iconbtn--sm" href={`tel:${k.parentPhone.replace(/\s/g, "")}`} aria-label={`${k.parentName}ga qo‘ng‘iroq`}>
                  <Icon name="phone" size={18} />
                </a>
                <Link className="cab-iconbtn cab-iconbtn--sm" href="/tarbiyachi/xabarlar" aria-label={`${k.parentName}ga yozish`}>
                  <Icon name="chat" size={18} />
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!editing} title={editing ? `${editing.firstName} ${editing.lastName} — allergiyalar` : ""} onClose={() => setEdit(null)}>
        {editing && (
          <AllergyEditor
            key={editing.id}
            initial={editing.allergies ?? []}
            initialNote={editing.allergyNote ?? ""}
            onSave={(keys, note) => { setAllergies(editing.id, keys, note); setEdit(null); }}
            onCancel={() => setEdit(null)}
          />
        )}
      </Dialog>
    </>
  );
}
