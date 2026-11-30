"use client";

import { Fragment, type ReactNode } from "react";
import { Shell, type NavItem } from "@/components/cabinet/Shell";
import { attendanceOn } from "@/lib/demo/store";
import { useTeacher } from "./useTeacher";

export function TeacherShell({ children }: { children: ReactNode }) {
  const { state, workday, teacher, teachers, group, kids, setTeacherId } = useTeacher();
  const ids = new Set(kids.map((k) => k.id));
  const unread = state.messages.filter((m) => ids.has(m.childId) && m.from !== "tarbiyachi" && !m.read).length;
  const today = attendanceOn(state, workday);
  const present = kids.filter((k) => today.get(k.id)?.status === "keldi");
  const missingReports = present.filter((k) => !state.reports.some((r) => r.childId === k.id && r.date === workday)).length;

  const nav: NavItem[] = [
    { href: "/tarbiyachi", label: "Bosh sahifa", icon: "dashboard" },
    { href: "/tarbiyachi/davomat", label: "Davomat", icon: "attendance" },
    { href: "/tarbiyachi/hisobot", label: "Kunlik hisobot", icon: "edit", badge: missingReports },
    { href: "/tarbiyachi/media", label: "Foto va video", icon: "camera" },
    { href: "/tarbiyachi/xabarlar", label: "Xabarlar", icon: "chat", badge: unread },
    { href: "/tarbiyachi/rivojlanish", label: "Rivojlanish", icon: "stats" },
    { href: "/tarbiyachi/guruhim", label: `${group.name} guruhi`, icon: "children" },
    { href: "/tarbiyachi/reyting", label: "Mening reytingim", icon: "star" },
  ];

  return (
    <Shell
      tone="green"
      roleLabel="Tarbiyachi"
      userName={teacher.fullName}
      art="/images/rollar/tarbiyachi.png"
      nav={nav}
      switcher={
        teachers.length > 1 && (
        <label className="cab-switch">
          <span>Namuna: tarbiyachi</span>
          <select className="cab-select" value={teacher.id} onChange={(e) => setTeacherId(e.target.value)} aria-label="Qaysi tarbiyachi sifatida ko‘rish">
            {teachers.map((t) => {
              const g = state.groups.find((x) => x.teacherId === t.id);
              return (
                <option key={t.id} value={t.id}>
                  {t.fullName} — {g ? g.name : "guruhsiz"}
                </option>
              );
            })}
          </select>
        </label>
        )
      }
    >
      {/* Tarbiyachi almashganda sahifalar yangidan ochiladi */}
      <Fragment key={teacher.id}>{children}</Fragment>
    </Shell>
  );
}
