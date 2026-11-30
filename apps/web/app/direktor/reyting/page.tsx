"use client";

import { useState } from "react";
import { useDemo, groupName } from "@/lib/demo/store";
import { Card, Avatar, Tabs } from "@/components/cabinet/ui";
import { Stars } from "@/components/cabinet/Allergy";
import { RatingSummary, ReviewList, ratingSummary } from "@/components/cabinet/Ratings";

export default function TeacherRatings() {
  const { state } = useDemo();
  const [teacher, setTeacher] = useState("all");
  const [sort, setSort] = useState<"rating" | "count">("rating");

  const people = state.staff
    .filter((s) => s.position === "tarbiyachi" || s.position === "yordamchi tarbiyachi")
    .map((s) => {
      const list = state.reviews.filter((r) => r.teacherId === s.id);
      const sum = ratingSummary(list);
      const g = state.groups.find((x) => x.teacherId === s.id) ?? state.groups.find((x) => x.id === s.groupId);
      return { s, list, ...sum, groupName: g ? groupName(state, g.id) : "—" };
    })
    .sort((a, b) => (sort === "rating" ? b.avg - a.avg || b.n - a.n : b.n - a.n));

  const shown = teacher === "all" ? state.reviews : state.reviews.filter((r) => r.teacherId === teacher);

  return (
    <div className="cab-grid">
      <Card title="Umumiy baho" >
        <RatingSummary reviews={state.reviews} />
      </Card>

      <Card
        title="Tarbiyachilar"
        className="cab-span-2"
        action={<Tabs<"rating" | "count"> label="Saralash" value={sort} onChange={setSort} options={[{ value: "rating", label: "Baho bo‘yicha" }, { value: "count", label: "Soni bo‘yicha" }]} />}
      >
        <ul className="cab-list">
          {people.map((p, i) => (
            <li key={p.s.id} className="cab-list__row">
              <span className="rank">{i + 1}</span>
              <Avatar name={p.s.fullName} color="#7B3FF2" />
              <span className="cab-list__main">
                <b>{p.s.fullName}</b>
                <small>{p.s.position} · {p.groupName}</small>
              </span>
              <span className="rating-inline">
                <Stars value={p.avg} size={16} />
                <b>{p.n ? p.avg.toFixed(1) : "—"}</b>
                <small>({p.n})</small>
              </span>
              <button type="button" className="cab-btn-sm" onClick={() => setTeacher(p.s.id)}>Sharhlar</button>
            </li>
          ))}
        </ul>
      </Card>

      <Card
        title={teacher === "all" ? "Barcha sharhlar" : `Sharhlar — ${state.staff.find((s) => s.id === teacher)?.fullName ?? ""}`}
        className="cab-span-3"
        action={
          <select className="cab-select" value={teacher} onChange={(e) => setTeacher(e.target.value)} aria-label="Tarbiyachi">
            <option value="all">Barcha tarbiyachilar</option>
            {people.map((p) => <option key={p.s.id} value={p.s.id}>{p.s.fullName}</option>)}
          </select>
        }
      >
        <p className="cab-muted cab-mb">Ota-ona ismlari faqat sizga (direktorga) ko‘rinadi. Tarbiyachilar sharhlarni ismsiz ko‘radi.</p>
        <ReviewList reviews={shown} staff={state.staff} showNames showTeacher={teacher === "all"} />
      </Card>
    </div>
  );
}
