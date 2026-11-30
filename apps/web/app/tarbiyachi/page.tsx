"use client";

import Link from "next/link";
import { attendanceOn } from "@/lib/demo/store";
import { Card, Stat, Avatar, Progress } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { fmtDate, parseIso } from "@/lib/demo/format";
import type { WeekDay } from "@/lib/demo/types";
import { useTeacher } from "./useTeacher";
import { dayConflicts, hasAllergy } from "@/lib/demo/allergens";
import { AllergyBadges, ConflictLine, Stars } from "@/components/cabinet/Allergy";
import { ratingSummary } from "@/components/cabinet/Ratings";

const DAYS: WeekDay[] = ["Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma"];

function nowMinutes() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

export default function TeacherHome() {
  const { state, workday, teacher, group, kids } = useTeacher();
  const today = attendanceOn(state, workday);
  const present = kids.filter((k) => today.get(k.id)?.status === "keldi");
  const unmarked = kids.filter((k) => !today.has(k.id));
  const reported = present.filter((k) => state.reports.some((r) => r.childId === k.id && r.date === workday));
  const ids = new Set(kids.map((k) => k.id));
  const unreadThreads = new Set(state.messages.filter((m) => ids.has(m.childId) && m.from === "ota-ona" && !m.read).map((m) => m.childId));
  const photosToday = state.media.filter((m) => m.groupId === group.id && m.createdAt.slice(0, 10) === workday).length;

  const dayName = DAYS[parseIso(workday).getDay() - 1] ?? "Dushanba";
  const menu = state.menu[dayName];
  const conflicts = dayConflicts(kids, state.menu, dayName);
  const allergic = kids.filter(hasAllergy);
  const rating = ratingSummary(state.reviews.filter((r) => r.teacherId === teacher.id));
  const nowM = nowMinutes();
  const currentIdx = state.schedule.reduce((acc, s, i) => (toMin(s.time) <= nowM ? i : acc), -1);

  const firstName = teacher.fullName.split(" ")[0];
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Xayrli tong" : hour < 18 ? "Xayrli kun" : "Xayrli kech";

  return (
    <div className="cab-grid">
      <div className="cab-hello cab-span-3" style={{ borderColor: group.color }}>
        <div>
          <p className="cab-hello__title">{hello}, {firstName}!</p>
          <p className="cab-muted">{group.name} guruhi · {group.ageRange} · {fmtDate(workday)}</p>
        </div>
        <div className="cab-hello__actions">
          <Link href="/tarbiyachi/davomat" className="btn btn--white"><Icon name="attendance" size={20} /> Davomat</Link>
          <Link href="/tarbiyachi/hisobot" className="btn btn--primary"><Icon name="edit" size={20} /> Hisobot yozish</Link>
        </div>
      </div>

      {conflicts.length > 0 && (
        <div className="allergy-panel cab-span-3" role="alert">
          <p className="allergy-panel__title">⚠ Bugungi menyuda allergiyasi bor bolalar uchun xavfli taomlar ({conflicts.length})</p>
          <ul>
            {conflicts.map(({ child, conflicts: c }) => (
              <li key={child.id}><b>{child.firstName} {child.lastName}</b> <ConflictLine conflicts={c} /></li>
            ))}
          </ul>
        </div>
      )}

      <div className="cab-stats">
        <Stat label="Bugun guruhda" value={`${present.length} / ${kids.length}`} sub={unmarked.length ? `${unmarked.length} ta belgilanmagan` : "Davomat to‘liq"} icon="children" color="#1FB97A" />
        <Stat label="Kunlik hisobotlar" value={`${reported.length} / ${present.length}`} sub={present.length - reported.length ? `${present.length - reported.length} ta qoldi` : "Hammasi yuborildi"} icon="edit" color="#2F6BFF" />
        <Stat label="Javob kutayotgan xabarlar" value={unreadThreads.size} sub="ota-onalardan" icon="chat" color="#E0469C" />
        <Stat label="Bugungi foto lavhalar" value={photosToday} sub="ota-onalar ko‘radi" icon="camera" color="#FF8A2B" />
      </div>

      <Card title="Kun tartibi" className="cab-span-2">
        <ol className="cab-now">
          {state.schedule.map((s, i) => (
            <li key={s.id} className={i === currentIdx ? "cab-now--on" : i < currentIdx ? "cab-now--done" : ""}>
              <time>{s.time}</time>
              <span>{s.activity}</span>
              {i === currentIdx && <em>Hozir</em>}
            </li>
          ))}
        </ol>
      </Card>

      <Card title={`Bugungi menyu — ${dayName}`}>
        <dl className="cab-meals">
          <div><dt>Nonushta</dt><dd>{menu.nonushta}</dd></div>
          <div><dt>Tushlik</dt><dd>{menu.tushlik}</dd></div>
          <div><dt>Poldnik</dt><dd>{menu.poldnik}</dd></div>
        </dl>
      </Card>

      <Card title="Hisobot holati" className="cab-span-2" action={<Link href="/tarbiyachi/hisobot" className="cab-link">Barchasi</Link>}>
        <Progress value={present.length ? (reported.length / present.length) * 100 : 0} color="#1FB97A" />
        <div className="cab-kidgrid">
          {present.map((k) => {
            const done = reported.includes(k);
            const name = `${k.firstName} ${k.lastName}`;
            return (
              <Link key={k.id} href={`/tarbiyachi/hisobot?bola=${k.id}`} className={`cab-kid ${done ? "cab-kid--done" : ""}`}>
                <Avatar name={name} color={group.color} size={34} />
                <span>{k.firstName}</span>
                {done && <Icon name="check" size={16} />}
              </Link>
            );
          })}
          {present.length === 0 && <p className="cab-empty">Avval davomatni belgilang.</p>}
        </div>
      </Card>

      <Card title={`Allergiyasi bor bolalar (${allergic.length})`} action={<Link href="/tarbiyachi/guruhim" className="cab-link">Guruh</Link>}>
        <ul className="cab-list">
          {allergic.map((k) => (
            <li key={k.id} className="cab-list__row cab-list__row--top">
              <span className="cab-list__main">
                <b>{k.firstName} {k.lastName}</b>
                <AllergyBadges child={k} />
                {k.allergyNote && <small>{k.allergyNote}</small>}
              </span>
            </li>
          ))}
          {allergic.length === 0 && <li className="cab-empty">Guruhda allergiyasi bor bola yo‘q.</li>}
        </ul>
      </Card>

      <Card title="Ota-onalar bahosi" action={<Link href="/tarbiyachi/reyting" className="cab-link">Sharhlar</Link>}>
        <div className="rating-inline rating-inline--big">
          <b>{rating.n ? rating.avg.toFixed(1) : "—"}</b>
          <Stars value={rating.avg} size={22} />
          <small>{rating.n} ta baho</small>
        </div>
      </Card>

      <Card title="Ota-onalardan" action={<Link href="/tarbiyachi/xabarlar" className="cab-link">Xabarlar</Link>}>
        <ul className="cab-list">
          {[...unreadThreads].slice(0, 4).map((cid) => {
            const k = kids.find((x) => x.id === cid);
            const last = [...state.messages].reverse().find((m) => m.childId === cid);
            if (!k || !last) return null;
            return (
              <li key={cid} className="cab-list__row cab-list__row--top">
                <Avatar name={k.parentName} color="#E0469C" size={34} />
                <span className="cab-list__main">
                  <b>{k.parentName}</b>
                  <small>{last.text}</small>
                </span>
              </li>
            );
          })}
          {unreadThreads.size === 0 && <li className="cab-empty">Yangi xabar yo‘q.</li>}
        </ul>
      </Card>
    </div>
  );
}
