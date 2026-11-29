"use client";

import { useDemo } from "@/lib/demo/store";

/** Namuna rejimida kirgan tarbiyachi. Backend ulanganda sessiyadan olinadi. */
export const TEACHER_ID = "s3";

export function useTeacher() {
  const demo = useDemo();
  const { state } = demo;
  const teacher = state.staff.find((s) => s.id === TEACHER_ID) ?? state.staff[0];
  const group = state.groups.find((g) => g.teacherId === teacher.id) ?? state.groups.find((g) => g.id === teacher.groupId) ?? state.groups[0];
  const kids = state.children.filter((c) => c.groupId === group.id).sort((a, b) => a.firstName.localeCompare(b.firstName));
  return { ...demo, teacher, group, kids };
}
