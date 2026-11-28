import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { LangProvider } from "@/lib/i18n";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-main",
});

export const metadata: Metadata = {
  title: "Smart Bog‘cha — raqamli bog‘cha ekotizimi",
  description:
    "Bog‘cha boshqaruvi, ta’lim-tarbiya va ota-ona bilan aloqa — barchasi bitta platformada. Direktor, tarbiyachi, ota-ona va bola uchun.",
};

export const viewport: Viewport = {
  themeColor: "#7B3FF2",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={nunito.variable}>
      <body>
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
