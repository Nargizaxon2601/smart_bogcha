import type { ReactNode } from "react";
import { DemoProvider } from "@/lib/demo/store";
import { ParentProvider } from "../otaona/useParent";
import { KidShell } from "./KidShell";
import "../kid.css";

export const metadata = { title: "Bolalar olami — Smart Bog‘cha" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DemoProvider role={["PARENT", "KID"]}>
      {/* Bola profili ota-ona profili bilan bir xil (ota-ona telefonida yoki planshetda ochiladi) */}
      <ParentProvider>
        <KidShell>{children}</KidShell>
      </ParentProvider>
    </DemoProvider>
  );
}
