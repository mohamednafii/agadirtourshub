import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { AdminHtmlLang } from "@/components/admin/i18n";
import { siteConfig } from "@/config/site";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", weight: ["600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: "Admin", template: "%s · Admin AgadirToursHub" },
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { themeColor: "#06243d" };

/** Root layout of the admin, in French or English (components/admin/i18n.tsx). The website has its own (app/(site), app/[lang]). */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-dvh">
        <AdminHtmlLang />
        {children}
      </body>
    </html>
  );
}
