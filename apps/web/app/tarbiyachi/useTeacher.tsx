"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useDemo } from "@/lib/demo/store";

/*
 * Namuna rejimida qaysi tarbiyachi sifatida kirilgani.
 * Backend ulanganda bu qiymat kirish sessiyasidan olinadi va almashtirib bo‘lmaydi.
 */
const DEFAULT_TEACHER = "s3";
const KEY = "sb-demo-teacher";

type Ctx = { teacherId: string; setTeacherId: (id: string) => void };
const TeacherCtx = createContext<Ctx>({ teacherId: DEFAULT_TEACHER, setTeacherId: () => {} });

export function TeacherProvider({ children }: { children: ReactNode }) {
  const [teacherId, setId] = useState(DEFAULT_TEACHER);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setId(saved);
    } catch {}
  }, []);

  const setTeacherId = (id: string) => {
    setId(id);
    try {
      localStorage.setItem(KEY, id);
    } catch {}
  };

  return <TeacherCtx.Provider value={{ teacherId, setTeacherId }}>{children}</TeacherCtx.Provider>;
}

export function useTeacher() {
  const demo = useDemo();
  const { teacherId, setTeacherId } = useContext(TeacherCtx);
  const { state, session } = demo;
  // API rejimida — tizimga kirgan tarbiyachining o‘zi; namuna rejimida — tanlangan
  const ownId = !session.demo ? session.user.staffId : null;
  const allTeachers = state.staff.filter((s) => s.position === "tarbiyachi");
  const teachers = ownId ? allTeachers.filter((s) => s.id === ownId) : allTeachers;
  const teacher = teachers.find((s) => s.id === (ownId ?? teacherId)) ?? teachers[0] ?? state.staff[0];
  const group =
    state.groups.find((g) => g.teacherId === teacher.id) ??
    state.groups.find((g) => g.id === teacher.groupId) ??
    state.groups[0];
  const kids = state.children.filter((c) => c.groupId === group.id).sort((a, b) => a.firstName.localeCompare(b.firstName));
  return { ...demo, teacher, teachers, group, kids, setTeacherId };
}
