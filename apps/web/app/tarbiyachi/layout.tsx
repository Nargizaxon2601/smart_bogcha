import type { ReactNode } from "react";
import { DemoProvider } from "@/lib/demo/store";
import { TeacherShell } from "./TeacherShell";
import { TeacherProvider } from "./useTeacher";
import "../cabinet.css";

export const metadata = { title: "Tarbiyachi kabineti — Smart Bog‘cha" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DemoProvider role="TEACHER">
      <TeacherProvider>
        <TeacherShell>{children}</TeacherShell>
      </TeacherProvider>
    </DemoProvider>
  );
}
