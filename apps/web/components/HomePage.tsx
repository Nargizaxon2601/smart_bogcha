"use client";

import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Roles } from "./Roles";
import { Features } from "./Features";
import { Pillars } from "./Pillars";
import { KidsWorld } from "./KidsWorld";
import { Modal } from "./Modal";
import { LoginForm } from "./LoginForm";
import { LogoMark, Play } from "./Icons";

export function HomePage() {
  const { t } = useLang();
  const [loginOpen, setLoginOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);

  return (
    <>
      <Header onLogin={() => setLoginOpen(true)} />
      <main>
        <Hero onStart={() => setLoginOpen(true)} onVideo={() => setVideoOpen(true)} />
        <Roles />
        <Features />
        <Pillars />
        <KidsWorld />

        <section id="aloqa" className="cta">
          <div className="container cta__box">
            <div>
              <h2 className="cta__title">{t.cta.title}</h2>
              <p className="cta__text">{t.cta.text}</p>
            </div>
            <Link className="btn btn--white btn--lg" href="/kirish?rejim=royxat">{t.cta.button}</Link>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__row">
          <span className="brand">
            <LogoMark width={36} height={36} />
            <span className="brand__name">Smart Bog‘cha</span>
          </span>
          <span>© {new Date().getFullYear()} Smart Bog‘cha. {t.footer}</span>
        </div>
      </footer>

      <Modal open={loginOpen} onClose={() => setLoginOpen(false)} title={t.modal.loginTitle} closeLabel={t.close}>
        <LoginForm />
      </Modal>

      <Modal open={videoOpen} onClose={() => setVideoOpen(false)} title={t.modal.videoTitle} closeLabel={t.close}>
        <div className="video-ph">
          <span className="video-ph__play"><Play width={36} height={36} /></span>
          <p>{t.modal.videoSoon}</p>
        </div>
      </Modal>
    </>
  );
}
