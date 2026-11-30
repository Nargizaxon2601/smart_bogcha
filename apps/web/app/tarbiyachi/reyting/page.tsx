"use client";

import { Card } from "@/components/cabinet/ui";
import { RatingSummary, ReviewList } from "@/components/cabinet/Ratings";
import { useTeacher } from "../useTeacher";

export default function MyRating() {
  const { state, teacher } = useTeacher();
  // Serverda tarbiyachiga faqat o‘ziga qoldirilgan baholar keladi; namuna rejimida filtrlaymiz
  const mine = state.reviews.filter((r) => r.teacherId === teacher.id);

  return (
    <div className="cab-grid">
      <Card title="Mening reytingim">
        <RatingSummary reviews={mine} />
      </Card>
      <Card title="Ota-onalar fikri" className="cab-span-2">
        <p className="cab-muted cab-mb">Sharhlar ismsiz ko‘rsatiladi — ota-onalar ochiq fikr bildirishi uchun.</p>
        <ReviewList reviews={mine} showNames={false} />
      </Card>
    </div>
  );
}
