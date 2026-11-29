"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang, type RoleId } from "@/lib/i18n";
import { Chevron } from "./Icons";
import { Reveal } from "./Reveal";

const ROLES: { id: RoleId; tone: string }[] = [
  { id: "direktor", tone: "blue" },
  { id: "tarbiyachi", tone: "green" },
  { id: "otaona", tone: "pink" },
  { id: "bola", tone: "yellow" },
];

export function Roles() {
  const { t } = useLang();

  return (
    <section id="rollar" className="roles">
      <h2 className="sr-only">{t.roles.title}</h2>
      <div className="container roles__grid">
        {ROLES.map((r, i) => {
          const item = t.roles.items[r.id];
          return (
            <Reveal key={r.id} delay={i * 90}>
              <Link href={r.id === "bola" ? "/bola-kirish" : `/kirish?rol=${r.id}`} className={`role-card role-card--${r.tone}`} aria-label={`${item.title} — ${t.roles.open}`}>
                <span className="role-card__art">
                  <Image src={`/images/rollar/${r.id}.png`} alt="" width={360} height={126} className="role-card__img" />
                </span>
                <span className="role-card__body">
                  <span className="role-card__text">
                    <span className="role-card__title">{item.title}</span>
                    <span className="role-card__desc">{item.text}</span>
                  </span>
                  <span className="role-card__go" aria-hidden="true">
                    <Chevron width={20} height={20} />
                  </span>
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
