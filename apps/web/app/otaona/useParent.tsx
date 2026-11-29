"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useDemo } from "@/lib/demo/store";

/*
 * Namuna rejimida qaysi bolaning ota-onasi sifatida kirilgani.
 * Haqiqiy tizimda bu kirish sessiyasidan olinadi va ota-ona boshqa bolani
 * tanlay olmaydi — faqat o‘z farzand(lar)ini ko‘radi.
 */
const KEY = "sb-demo-child";

type Ctx = { childId: string | null; setChildId: (id: string) => void };
const ParentCtx = createContext<Ctx>({ childId: null, setChildId: () => {} });

export function ParentProvider({ children }: { children: ReactNode }) {
  const [childId, setId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setId(saved);
    } catch {}
  }, []);

  const setChildId = (id: string) => {
    setId(id);
    try {
      localStorage.setItem(KEY, id);
    } catch {}
  };

  return <ParentCtx.Provider value={{ childId, setChildId }}>{children}</ParentCtx.Provider>;
}

export function useParent() {
  const demo = useDemo();
  const { childId, setChildId } = useContext(ParentCtx);
  const { state } = demo;
  // Standart: Lola guruhidagi birinchi bola (namunada unga xabarlar bor)
  const child = state.children.find((c) => c.id === childId) ?? state.children.find((c) => c.groupId === "g3") ?? state.children[0];
  const group = state.groups.find((g) => g.id === child.groupId) ?? state.groups[0];
  const teacher = state.staff.find((s) => s.id === group.teacherId) ?? null;
  const childName = `${child.firstName} ${child.lastName}`;
  return { ...demo, child, childName, group, teacher, setChildId };
}
