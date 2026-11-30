"use client";

import Link from "next/link";
import { Card, Avatar, Badge } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { ReportView } from "@/components/cabinet/ReportView";
import { ageYears, fmtDate, fmtMoney, parseIso } from "@/lib/demo/format";
import type { WeekDay } from "@/lib/demo/types";
import { useParent } from "./useParent";
import { childConflicts } from "@/lib/demo/allergens";
import { ConflictLine } from "@/components/cabinet/Allergy";

const DAYS: WeekDay[] = ["Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma"];

export default function ParentToday() {
  const { state, workday, currentMonth, child, childName, group, teacher } = useParent();
  const att = state.attendance.find((a) => a.childId === child.id && a.date === workday);
  const todayReport = state.reports.find((r) => r.childId === child.id && r.date === workday);
  const lastReport = todayReport ?? state.reports.filter((r) => r.childId === child.id).sort((a, b) => b.date.localeCompare(a.date))[0];
  const dayName = DAYS[parseIso(lastReport?.date ?? workday).getDay() - 1] ?? "Dushanba";
  const photos = state.media.filter((m) => m.groupId === group.id && (m.childIds.length === 0 || m.childIds.includes(child.id))).slice(0, 4);
  const pay = state.payments.find((p) => p.childId === child.id && p.month === currentMonth);
  const unread = state.messages.filter((m) => m.childId === child.id && m.from !== "ota-ona" && !m.read);
  const todayDay = DAYS[parseIso(workday).getDay() - 1] ?? "Dushanba";
  const conflicts = childConflicts(child, state.menu[todayDay]);
  const kidStars = Object.values(state.kidStars?.[child.id] ?? {}).reduce((a, b) => a + b, 0);
  const news = state.announcements.filter((a) => a.audience === "hammaga" || a.audience === group.id).slice(0, 2);

  const statusText = !att
    ? "Hali belgilanmagan"
    : att.status === "keldi"
      ? att.checkOut
        ? `Uyga ketdi · ${att.checkOut}`
        : `Bog‘chada · ${att.checkIn} da keldi`
      : att.status === "kasal"
        ? "Kasal deb belgilangan"
        : att.status === "sababli"
          ? "Sababli kelmadi"
          : "Kelmadi";
  const statusTone = !att ? "gray" : att.status === "keldi" ? (att.checkOut ? "blue" : "green") : att.status === "kelmadi" ? "red" : "orange";

  return (
    <div className="cab-grid">
      <div className="kid-hero cab-span-3" style={{ borderColor: group.color }}>
        <Avatar name={childName} color={group.color} size={76} />
        <div className="kid-hero__text">
          <p className="kid-hero__name">{childName}</p>
          <p className="cab-muted">{ageYears(child.birthDate)} yosh · {group.name} guruhi · tarbiyachi: {teacher?.fullName ?? "—"}</p>
        </div>
        <div className="kid-hero__status">
          <small>{fmtDate(workday)}</small>
          <Badge tone={statusTone as "gray" | "green" | "blue" | "red" | "orange"}>{statusText}</Badge>
          <Link href="/bola" className="kid-hero__play">★ {kidStars} · Bolalar olamini ochish</Link>
        </div>
      </div>

      {conflicts.length > 0 && (
        <div className="allergy-panel cab-span-3" role="alert">
          <p className="allergy-panel__title">⚠ Bugungi menyuda {child.firstName}ning allergiyasiga to‘g‘ri kelmaydigan taom bor</p>
          <p><ConflictLine conflicts={conflicts} /></p>
          <p className="cab-muted">Tarbiyachi bu haqda ogohlantirilgan. Savol bo‘lsa, “Tarbiyachi bilan aloqa” bo‘limida yozing.</p>
        </div>
      )}

      <Card
        className="cab-span-2"
        title={todayReport ? "Bugungi kun qanday o‘tdi" : lastReport ? `Oxirgi hisobot — ${fmtDate(lastReport.date)}` : "Kunlik hisobot"}
        action={<Link href="/otaona/hisobotlar" className="cab-link">Barcha hisobotlar</Link>}
      >
        {!todayReport && att?.status === "keldi" && (
          <p className="cab-readonly cab-mb"><Icon name="clock" size={18} /> Bugungi hisobot kun oxirida tarbiyachi tomonidan yuboriladi.</p>
        )}
        {lastReport ? <ReportView report={lastReport} menu={state.menu[dayName]} /> : <p className="cab-empty">Hali hisobot yo‘q.</p>}
      </Card>

      <div className="cab-stackgap">
        <Card title="To‘lov">
          {pay?.paidAt ? (
            <p className="pay-ok"><Icon name="check" size={22} /> Shu oy uchun to‘langan</p>
          ) : (
            <>
              <p className="pay-due">{fmtMoney(pay?.amount ?? child.monthlyFee)}</p>
              <p className="cab-muted cab-mb">shu oy uchun to‘lanmagan</p>
              <Link href="/otaona/tolovlar" className="btn btn--primary btn--block">To‘lash</Link>
            </>
          )}
        </Card>

        <Card title="Tarbiyachidan" action={<Link href="/otaona/xabarlar" className="cab-link">Yozish</Link>}>
          {unread.length ? (
            <ul className="cab-list">
              {unread.slice(-2).map((m) => (
                <li key={m.id} className="cab-list__row cab-list__row--top">
                  <span className="cab-list__main"><b>{m.from === "direktor" ? "Direktor" : teacher?.fullName ?? "Tarbiyachi"}</b><small>{m.text}</small></span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="cab-muted">Yangi xabar yo‘q.</p>
          )}
        </Card>
      </div>

      <Card title="Bog‘chadan lavhalar" className="cab-span-2" action={<Link href="/otaona/media" className="cab-link">Barchasi</Link>}>
        <div className="kid-photos">
          {photos.map((p) => (
            <Link key={p.id} href="/otaona/media" className="kid-photos__item">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.images[0]} alt={p.caption || "Bog‘chadan lavha"} loading="lazy" />
              <span>{p.caption}</span>
            </Link>
          ))}
          {photos.length === 0 && <p className="cab-empty">Hali rasm joylanmagan.</p>}
        </div>
      </Card>

      <Card title="E’lonlar" action={<Link href="/otaona/elonlar" className="cab-link">Barchasi</Link>}>
        <ul className="cab-list">
          {news.map((a) => (
            <li key={a.id} className="cab-list__row cab-list__row--top">
              <span className="cab-list__main"><b>{a.title}</b><small>{a.text}</small></span>
            </li>
          ))}
          {news.length === 0 && <li className="cab-empty">E’lon yo‘q.</li>}
        </ul>
      </Card>
    </div>
  );
}
