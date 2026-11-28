"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLang, type RoleId } from "@/lib/i18n";
import { LoginForm } from "@/components/LoginForm";
import { LogoMark } from "@/components/Icons";

const ROLE_IDS: RoleId[] = ["direktor", "tarbiyachi", "otaona", "bola"];

export function LoginPage() {
  const { t } = useLang();
  const params = useSearchParams();
  const raw = params.get("rol");
  const role: RoleId = ROLE_IDS.includes(raw as RoleId) ? (raw as RoleId) : "otaona";

  return (
    <main className="auth">
      <div className="auth__card">
        <Link href="/" className="brand">
          <LogoMark width={44} height={44} />
          <span className="brand__name">Smart Bog‘cha</span>
        </Link>
        <Image src={`/images/rollar/${role}.png`} alt="" width={360} height={126} className="auth__art" priority />
        <h1 className="auth__title">{t.modal.loginTitle}</h1>
        <LoginForm key={role} initialRole={role} />
        <Link href="/" className="auth__back">← {t.nav.home}</Link>
      </div>
    </main>
  );
}
