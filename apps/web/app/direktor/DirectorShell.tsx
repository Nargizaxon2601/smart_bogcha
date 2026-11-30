"use client";

import type { ReactNode } from "react";
import { Shell, type NavItem } from "@/components/cabinet/Shell";
import { useDemo } from "@/lib/demo/store";

export function DirectorShell({ children }: { children: ReactNode }) {
  const { state, currentMonth, session } = useDemo();
  const unpaid = state.payments.filter((p) => p.month === currentMonth && !p.paidAt).length;

  const nav: NavItem[] = [
    { href: "/direktor", label: "Bosh panel", icon: "dashboard" },
    { href: "/direktor/bolalar", label: "Bolalar", icon: "children" },
    { href: "/direktor/guruhlar", label: "Guruhlar", icon: "groups" },
    { href: "/direktor/xodimlar", label: "Xodimlar", icon: "staff" },
    { href: "/direktor/davomat", label: "Davomat", icon: "attendance" },
    { href: "/direktor/tolovlar", label: "To‘lovlar", icon: "payments", badge: unpaid },
    { href: "/direktor/menyu", label: "Menyu va kun tartibi", icon: "menu" },
    { href: "/direktor/elonlar", label: "E’lonlar", icon: "announce" },
    { href: "/direktor/statistika", label: "Statistika", icon: "stats" },
    { href: "/direktor/reyting", label: "Tarbiyachilar reytingi", icon: "star" },
  ];

  return (
    <Shell tone="blue" roleLabel="Direktor" userName={!session.demo ? session.user.fullName : "Direktor"} art="/images/rollar/direktor.png" nav={nav}>
      {children}
    </Shell>
  );
}
