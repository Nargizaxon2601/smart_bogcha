"use client";

import { Card, Badge, Empty } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate } from "@/lib/demo/format";
import { useParent } from "../useParent";

export default function ParentAnnouncements() {
  const { state, group } = useParent();
  // Ota-ona faqat umumiy va o‘z guruhiga yuborilgan e'lonlarni ko‘radi
  const list = state.announcements.filter((a) => a.audience === "hammaga" || a.audience === group.id);
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();

  return (
    <Card>
      <ul className="news">
        {list.map((a) => (
          <li key={a.id} className="news__item">
            <span className="news__icon"><Icon name="announce" size={24} /></span>
            <div className="cab-list__main">
              <span className="news__head">
                <b>{a.title}</b>
                {a.createdAt > weekAgo && <Badge tone="violet">Yangi</Badge>}
                <Badge tone={a.audience === "hammaga" ? "gray" : "blue"}>{a.audience === "hammaga" ? "Barcha ota-onalarga" : `${group.name} guruhiga`}</Badge>
              </span>
              <p className="news__text">{a.text}</p>
              <small className="cab-muted">{fmtDate(a.createdAt.slice(0, 10))} · Bog‘cha ma’muriyati</small>
            </div>
          </li>
        ))}
      </ul>
      {list.length === 0 && <Empty>Hozircha e’lon yo‘q.</Empty>}
    </Card>
  );
}
