"use client";

import { Fragment, type ReactNode } from "react";
import { Shell, type NavItem } from "@/components/cabinet/Shell";
import { useParent } from "./useParent";

export function ParentShell({ children }: { children: ReactNode }) {
  const { state, currentMonth, child, childName, setChildId, mode } = useParent();
  const unread = state.messages.filter((m) => m.childId === child.id && m.from !== "ota-ona" && !m.read).length;
  const debt = state.payments.filter((p) => p.childId === child.id && !p.paidAt && p.month <= currentMonth).length;

  const nav: NavItem[] = [
    { href: "/otaona", label: "Bugun", icon: "home" },
    { href: "/otaona/hisobotlar", label: "Kunlik hisobotlar", icon: "edit" },
    { href: "/otaona/davomat", label: "Davomat", icon: "attendance" },
    { href: "/otaona/media", label: "Foto lavhalar", icon: "camera" },
    { href: "/otaona/rivojlanish", label: "Rivojlanish", icon: "stats" },
    { href: "/otaona/tolovlar", label: "To‘lovlar", icon: "payments", badge: debt },
    { href: "/otaona/xabarlar", label: "Tarbiyachi bilan aloqa", icon: "chat", badge: unread },
    { href: "/otaona/elonlar", label: "E’lonlar", icon: "announce" },
    { href: "/otaona/baholash", label: "Tarbiyachini baholash", icon: "star" },
    { href: "/otaona/profil", label: "Farzandim", icon: "children" },
  ];

  return (
    <Shell
      tone="pink"
      roleLabel="Ota-ona"
      userName={child.parentName}
      art="/images/rollar/otaona.png"
      nav={nav}
      switcher={
        state.children.length > 1 && (
        <label className="cab-switch">
          <span>{mode === "demo" ? "Namuna: farzand" : "Farzandim"}</span>
          <select className="cab-select" value={child.id} onChange={(e) => setChildId(e.target.value)} aria-label="Qaysi bolaning ota-onasi sifatida ko‘rish">
            {state.groups.map((g) => (
              <optgroup key={g.id} label={g.name}>
                {state.children
                  .filter((c) => c.groupId === g.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        )
      }
    >
      <Fragment key={child.id}>
        <span className="sr-only">{childName}</span>
        {children}
      </Fragment>
    </Shell>
  );
}
