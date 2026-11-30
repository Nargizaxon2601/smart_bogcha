"use client";

import { useState } from "react";
import { Card, Avatar } from "@/components/cabinet/ui";
import { Stars } from "@/components/cabinet/Allergy";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate } from "@/lib/demo/format";
import type { Staff } from "@/lib/demo/types";
import { useParent } from "../useParent";

const HINTS = ["", "Juda yomon", "Yomon", "O‘rtacha", "Yaxshi", "A’lo"];

/** Ota-ona farzandi guruhidagi tarbiyachi va yordamchi tarbiyachini baholaydi */
export default function RateTeachers() {
  const { state, child, group } = useParent();
  const staff = state.staff.filter((s) => (s.position === "tarbiyachi" || s.position === "yordamchi tarbiyachi") && (s.groupId === group.id || group.teacherId === s.id));

  return (
    <div className="cab-grid">
      <div className="cab-span-3 rate-intro">
        <p>
          <b>Tarbiyachilarni baholang.</b> Bahongiz va sharhingiz direktorga ismingiz bilan, tarbiyachiga esa <b>ismsiz</b> ko‘rinadi. Bahoni istalgan vaqtda o‘zgartirishingiz mumkin.
        </p>
      </div>
      {staff.map((s) => (
        <RateCard key={s.id} s={s} childId={child.id} />
      ))}
      {staff.length === 0 && (
        <Card className="cab-span-3"><p className="cab-empty">Guruhga hali tarbiyachi biriktirilmagan.</p></Card>
      )}
    </div>
  );
}

function RateCard({ s, childId }: { s: Staff; childId: string }) {
  const { state, saveReview } = useParent();
  const mine = state.reviews.find((r) => r.teacherId === s.id && (r.mine || r.childId === childId));
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [comment, setComment] = useState(mine?.comment ?? "");
  const [saved, setSaved] = useState(false);

  return (
    <Card className="rate-card">
      <div className="rate-card__head">
        <Avatar name={s.fullName} color="#E0469C" size={52} />
        <span className="cab-list__main">
          <b>{s.fullName}</b>
          <small>{s.position}</small>
        </span>
      </div>
      <form
        className="cab-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!rating) return;
          saveReview({ teacherId: s.id, childId, rating, comment: comment.trim() });
          setSaved(true);
        }}
      >
        <div className="rate-card__stars">
          <Stars value={rating} onChange={(v) => { setRating(v); setSaved(false); }} size={36} label={`${s.fullName} bahosi`} />
          <span className="cab-muted">{rating ? HINTS[rating] : "Yulduzni bosing"}</span>
        </div>
        <label className="field">
          <span className="login__label">Sharh (ixtiyoriy)</span>
          <textarea className="cab-textarea" rows={3} maxLength={1000} value={comment} onChange={(e) => { setComment(e.target.value); setSaved(false); }} placeholder="Nimasi yoqdi? Nimani yaxshilash mumkin?" />
        </label>
        <div className="cab-confirm">
          <button type="submit" className="btn btn--primary" disabled={!rating}>
            <Icon name="send" size={18} /> {mine ? "Yangilash" : "Yuborish"}
          </button>
          {saved && <span className="cab-ok" role="status">Rahmat! Bahongiz saqlandi.</span>}
          {!saved && mine && <span className="cab-muted">Oxirgi marta: {fmtDate(mine.updatedAt.slice(0, 10))}</span>}
        </div>
      </form>
    </Card>
  );
}
