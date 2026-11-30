"use client";

import type { Review, Staff } from "@/lib/demo/types";
import { fmtDate } from "@/lib/demo/format";
import { Stars } from "./Allergy";
import { Avatar } from "./ui";

export function ratingSummary(reviews: Review[]) {
  const n = reviews.length;
  const avg = n ? reviews.reduce((a, r) => a + r.rating, 0) / n : 0;
  const dist = [5, 4, 3, 2, 1].map((s) => ({ s, n: reviews.filter((r) => r.rating === s).length }));
  return { n, avg, dist };
}

/** O‘rtacha baho, yulduzlar va taqsimot */
export function RatingSummary({ reviews }: { reviews: Review[] }) {
  const { n, avg, dist } = ratingSummary(reviews);
  return (
    <div className="rating-sum">
      <div className="rating-sum__big">
        <b>{n ? avg.toFixed(1) : "—"}</b>
        <Stars value={avg} size={20} />
        <small>{n} ta baho</small>
      </div>
      <div className="rating-sum__dist">
        {dist.map((d) => (
          <div key={d.s} className="rating-sum__row">
            <span>{d.s} ★</span>
            <span className="cab-progress"><span style={{ width: `${n ? (d.n / n) * 100 : 0}%`, background: "#FFB020" }} /></span>
            <small>{d.n}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Sharhlar ro‘yxati. showNames=false — tarbiyachiga ismsiz ko‘rsatish */
export function ReviewList({ reviews, staff, showNames, showTeacher }: { reviews: Review[]; staff?: Staff[]; showNames: boolean; showTeacher?: boolean }) {
  if (!reviews.length) return <p className="cab-empty">Hali baho qoldirilmagan.</p>;
  return (
    <ul className="review-list">
      {reviews.map((r) => (
        <li key={r.id} className="review">
          <div className="review__head">
            {showNames ? <Avatar name={r.parentName ?? "Ota-ona"} color="#E0469C" size={34} /> : <span className="review__anon" aria-hidden="true">👤</span>}
            <span className="cab-list__main">
              <b>{showNames ? r.parentName ?? "Ota-ona" : "Ota-ona"}</b>
              <small>
                {showNames && r.childName ? `${r.childName}ning ota-onasi · ` : ""}
                {showTeacher && staff ? `${staff.find((s) => s.id === r.teacherId)?.fullName ?? ""} · ` : ""}
                {fmtDate(r.updatedAt.slice(0, 10))}
              </small>
            </span>
            <Stars value={r.rating} size={16} />
          </div>
          {r.comment && <p className="review__text">{r.comment}</p>}
        </li>
      ))}
    </ul>
  );
}
