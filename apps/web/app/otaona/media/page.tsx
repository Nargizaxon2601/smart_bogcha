"use client";

import { useEffect, useState } from "react";
import { Card, Empty } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate } from "@/lib/demo/format";
import { useParent } from "../useParent";

type Photo = { src: string; caption: string; date: string; tagged: boolean };

export default function ParentMedia() {
  const { state, child, group } = useParent();
  const [onlyMine, setOnlyMine] = useState(false);
  const [idx, setIdx] = useState<number | null>(null);

  // Ota-ona faqat o‘z guruhining umumiy rasmlarini va farzandi belgilangan rasmlarni ko‘radi
  const posts = state.media.filter((m) => m.groupId === group.id && (m.childIds.length === 0 || m.childIds.includes(child.id)));
  const photos: Photo[] = posts
    .filter((p) => !onlyMine || p.childIds.includes(child.id))
    .flatMap((p) => p.images.map((src) => ({ src, caption: p.caption, date: p.createdAt.slice(0, 10), tagged: p.childIds.includes(child.id) })));

  useEffect(() => {
    if (idx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIdx(null);
      if (e.key === "ArrowRight") setIdx((i) => (i === null ? i : Math.min(photos.length - 1, i + 1)));
      if (e.key === "ArrowLeft") setIdx((i) => (i === null ? i : Math.max(0, i - 1)));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [idx, photos.length]);

  const cur = idx !== null ? photos[idx] : null;

  return (
    <>
      <Card>
        <div className="cab-toolbar">
          <span className="cab-muted">{photos.length} ta rasm · {group.name} guruhi</span>
          <label className="cab-check cab-ml-auto">
            <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} />
            Faqat {child.firstName} belgilangan rasmlar
          </label>
        </div>
        <div className="gallery">
          {photos.map((p, i) => (
            <button key={`${p.src}-${i}`} type="button" className="gallery__item" onClick={() => setIdx(i)} aria-label={`Rasmni kattalashtirish: ${p.caption || fmtDate(p.date)}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt="" loading="lazy" />
              {p.tagged && <span className="gallery__tag">{child.firstName}</span>}
              <span className="gallery__date">{fmtDate(p.date)}</span>
            </button>
          ))}
        </div>
        {photos.length === 0 && <Empty>Hali rasm yo‘q.</Empty>}
      </Card>

      {cur && idx !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Rasm" onMouseDown={(e) => e.target === e.currentTarget && setIdx(null)}>
          <button type="button" className="lightbox__close" onClick={() => setIdx(null)} aria-label="Yopish"><Icon name="close" size={26} /></button>
          <button type="button" className="lightbox__nav lightbox__nav--prev" disabled={idx === 0} onClick={() => setIdx(idx - 1)} aria-label="Oldingi"><Icon name="chevronLeft" size={30} /></button>
          <figure className="lightbox__fig">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cur.src} alt={cur.caption || "Bog‘chadan lavha"} />
            <figcaption>
              <b>{cur.caption || "Izohsiz"}</b> · {fmtDate(cur.date)}
              <a href={cur.src} download className="lightbox__dl"><Icon name="arrowUp" size={16} style={{ transform: "rotate(180deg)" }} /> Yuklab olish</a>
            </figcaption>
          </figure>
          <button type="button" className="lightbox__nav lightbox__nav--next" disabled={idx === photos.length - 1} onClick={() => setIdx(idx + 1)} aria-label="Keyingi"><Icon name="chevronRight" size={30} /></button>
        </div>
      )}
    </>
  );
}
