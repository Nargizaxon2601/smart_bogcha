import type { ReactNode } from "react";
import { DemoProvider } from "@/lib/demo/store";
import { ParentShell } from "./ParentShell";
import { ParentProvider } from "./useParent";
import "../cabinet.css";

export const metadata = { title: "Ota-ona kabineti — Smart Bog‘cha" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DemoProvider>
      <ParentProvider>
        <ParentShell>{children}</ParentShell>
      </ParentProvider>
    </DemoProvider>
  );
}
