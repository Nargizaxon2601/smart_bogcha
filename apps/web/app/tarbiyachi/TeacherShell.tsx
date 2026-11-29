"use client";

import type { ReactNode } from "react";
import { Shell, type NavItem } from "@/components/cabinet/Shell";
import { attendanceOn } from "@/lib/demo/store";
import { useTeacher } from "./useTeacher";

export function TeacherShell({ children }: { children: ReactNode }) {
  const { state, workday, teacher, group, kids } = useTeacher();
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
  ];

  return (
    <Shell tone="green" roleLabel="Tarbiyachi" userName={teacher.fullName} art="/images/rollar/tarbiyachi.png" nav={nav}>
      {children}
    </Shell>
  );
}
