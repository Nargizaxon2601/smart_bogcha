import type { ReactNode } from "react";
import { DemoProvider } from "@/lib/demo/store";
import { DirectorShell } from "./DirectorShell";
import "../cabinet.css";

export const metadata = { title: "Direktor kabineti — Smart Bog‘cha" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DemoProvider>
      <DirectorShell>{children}</DirectorShell>
    </DemoProvider>
  );
}
