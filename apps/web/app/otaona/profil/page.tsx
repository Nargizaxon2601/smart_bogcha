"use client";

import { Card, Avatar } from "@/components/cabinet/ui";
import { Icon } from "@/components/cabinet/icons";
import { ageYears, fmtDate, fmtMoney, parseIso } from "@/lib/demo/format";
import type { WeekDay } from "@/lib/demo/types";
import { useParent } from "../useParent";
import { KidAccess } from "@/components/cabinet/KidAccess";
import { AllergyEditor } from "@/components/cabinet/Allergy";

const DAYS: WeekDay[] = ["Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma"];

export default function ChildProfile() {
  const { state, workday, child, childName, group, teacher, mode, setAllergies } = useParent();
  const helpers = state.staff.filter((s) => s.groupId === group.id && s.id !== teacher?.id);
  const nurse = state.staff.find((s) => s.position === "hamshira");
  const birth = parseIso(child.birthDate);
  const today = DAYS[parseIso(workday).getDay() - 1];

  return (
    <div className="cab-grid">
      <Card className="cab-span-3">
        <div className="profile">
          <Avatar name={childName} color={group.color} size={96} />
          <div>
            <p className="kid-hero__name">{childName}</p>
            <p className="cab-muted">{child.gender === "qiz" ? "Qiz" : "O‘g‘il"} · {ageYears(child.birthDate)} yosh</p>
          </div>
          <dl className="profile__facts">
            <div><dt>Tug‘ilgan sana</dt><dd>{fmtDate(child.birthDate)} {birth.getFullYear()}</dd></div>
            <div><dt>Guruh</dt><dd>{group.name} · {group.ageRange}</dd></div>
            <div><dt>Xona</dt><dd>{group.room}</dd></div>
            <div><dt>Bog‘chaga kelgan</dt><dd>{fmtDate(child.enrolledAt)} {child.enrolledAt.slice(0, 4)}</dd></div>
            <div><dt>Oylik to‘lov</dt><dd>{fmtMoney(child.monthlyFee)}</dd></div>
          </dl>
        </div>
      </Card>

      <Card title="Allergiyalar" className="cab-span-3">
        <p className="cab-muted cab-mb">
          Belgilangan allergiyalar tarbiyachiga ko‘rinadi va tizim bog‘cha menyusini avtomatik tekshiradi: xavfli taom bo‘lsa, tarbiyachi va sizga ogohlantirish chiqadi.
        </p>
        <AllergyEditor key={child.id} initial={child.allergies ?? []} initialNote={child.allergyNote ?? ""} onSave={(keys, note) => setAllergies(child.id, keys, note)} />
      </Card>

      <KidAccess child={child} allChildIds={state.children.map((c) => c.id)} demo={mode === "demo"} />

      <Card title="Kim bilan bog‘lanish mumkin">
        <ul className="cab-list">
          {[...(teacher ? [{ p: teacher, role: "Tarbiyachi" }] : []), ...helpers.map((h) => ({ p: h, role: h.position })), ...(nurse ? [{ p: nurse, role: "Hamshira" }] : [])].map(({ p, role }) => (
            <li key={p.id} className="cab-list__row">
              <Avatar name={p.fullName} color={group.color} size={38} />
              <span className="cab-list__main"><b>{p.fullName}</b><small>{role}</small></span>
              <a className="cab-iconbtn cab-iconbtn--sm" href={`tel:${p.phone.replace(/\s/g, "")}`} aria-label={`${p.fullName}ga qo‘ng‘iroq`}><Icon name="phone" size={18} /></a>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Kun tartibi">
        <ol className="cab-now">
          {state.schedule.map((s) => (
            <li key={s.id}><time>{s.time}</time><span>{s.activity}</span></li>
          ))}
        </ol>
      </Card>

      <Card title="Haftalik menyu">
        <div className="week-menu">
          {DAYS.map((d) => (
            <details key={d} className="week-menu__day" open={d === today}>
              <summary>{d}{d === today && <span className="cab-badge cab-badge--violet">bugun</span>}</summary>
              <dl className="cab-meals">
                <div><dt>Nonushta</dt><dd>{state.menu[d].nonushta}</dd></div>
                <div><dt>Tushlik</dt><dd>{state.menu[d].tushlik}</dd></div>
                <div><dt>Poldnik</dt><dd>{state.menu[d].poldnik}</dd></div>
              </dl>
            </details>
          ))}
        </div>
      </Card>
    </div>
  );
}
