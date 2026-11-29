"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Card, Empty } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate } from "@/lib/demo/format";
import { useTeacher } from "../useTeacher";

/** Rasmni brauzerda kichraytiradi (namuna rejimida localStorage to‘lib qolmasligi uchun). */
function shrink(file: File, max = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * k);
      canvas.height = Math.round(img.height * k);
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Rasmni o‘qib bo‘lmadi"));
    };
    img.src = url;
  });
}

export default function MediaPage() {
  const { state, group, kids, addMedia, removeMedia } = useTeacher();
  const [images, setImages] = useState<string[]>([]);
  const [caption, setCaption] = useState("");
  const [tagged, setTagged] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const feed = state.media.filter((m) => m.groupId === group.id);

  const onFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 6 - images.length);
    if (!files.length) return;
    setBusy(true);
    setError("");
    try {
      const out = await Promise.all(files.map((f) => shrink(f)));
      setImages((xs) => [...xs, ...out].slice(0, 6));
    } catch {
      setError("Ba’zi fayllarni o‘qib bo‘lmadi. Faqat rasm (JPG, PNG) tanlang.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!images.length) {
      setError("Kamida bitta rasm tanlang.");
      return;
    }
    addMedia({ groupId: group.id, childIds: tagged, caption: caption.trim(), images });
    setImages([]);
    setCaption("");
    setTagged([]);
  };

  const toggle = (id: string) => setTagged((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));

  return (
    <div className="cab-grid">
      <Card title="Yangi lavha joylash" className="cab-span-3">
        <form className="cab-form" onSubmit={onSubmit}>
          <div className="cab-upload">
            {images.map((src, i) => (
              <div key={i} className="cab-upload__thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Tanlangan rasm ${i + 1}`} />
                <button type="button" className="cab-upload__x" aria-label={`${i + 1}-rasmni olib tashlash`} onClick={() => setImages((xs) => xs.filter((_, j) => j !== i))}>
                  <Icon name="close" size={16} />
                </button>
              </div>
            ))}
            {images.length < 6 && (
              <label className="cab-upload__add">
                <input ref={fileRef} type="file" accept="image/*" multiple onChange={onFiles} />
                <Icon name="image" size={30} />
                <span>{busy ? "Yuklanmoqda…" : "Rasm tanlash"}</span>
                <small>6 tagacha</small>
              </label>
            )}
          </div>
          <label className="field">
            <span className="login__label">Izoh</span>
            <input value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={160} placeholder="Masalan: Musiqa mashg‘ulotida yangi qo‘shiq o‘rgandik" />
          </label>
          <fieldset className="cab-report__block">
            <legend>Rasmda kimlar bor? <small className="cab-muted">(tanlanmasa — butun guruh ota-onalari ko‘radi)</small></legend>
            <div className="cab-chips">
              {kids.map((k) => (
                <button key={k.id} type="button" aria-pressed={tagged.includes(k.id)} className={`cab-chipbtn ${tagged.includes(k.id) ? "cab-chipbtn--on" : ""}`} onClick={() => toggle(k.id)}>
                  {k.firstName} {k.lastName[0]}.
                </button>
              ))}
            </div>
          </fieldset>
          {error && <p className="login__note" role="alert">{error}</p>}
          <div className="cab-confirm">
            <button type="submit" className="btn btn--primary btn--lg" disabled={busy}><Icon name="send" size={20} /> Joylash</button>
            <span className="cab-muted">Video yuklash himoyalangan server ulangach qo‘shiladi.</span>
          </div>
        </form>
      </Card>

      <div className="cab-feed cab-span-3">
        {feed.map((m) => (
          <article key={m.id} className="cab-post">
            <div className={`cab-post__imgs cab-post__imgs--${Math.min(m.images.length, 3)}`}>
              {m.images.slice(0, 3).map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={src} alt={m.caption || "Guruhdan lavha"} loading="lazy" />
              ))}
            </div>
            <div className="cab-post__body">
              <p className="cab-post__cap">{m.caption || "Izohsiz"}</p>
              <p className="cab-muted">
                {fmtDate(m.createdAt.slice(0, 10))} · {m.childIds.length ? m.childIds.map((id) => kids.find((k) => k.id === id)?.firstName).filter(Boolean).join(", ") : "Butun guruh"}
              </p>
            </div>
            <button type="button" className="cab-iconbtn cab-iconbtn--sm cab-post__del" aria-label="Lavhani o‘chirish" onClick={() => removeMedia(m.id)}>
              <Icon name="trash" size={18} />
            </button>
          </article>
        ))}
        {feed.length === 0 && <Card><Empty>Hali lavha joylanmagan.</Empty></Card>}
      </div>
    </div>
  );
}
