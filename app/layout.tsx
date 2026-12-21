import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { defaultLocale, languageAlternates } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["600", "700", "800"],
  display: "swap",
});

const title = "Agadir Airport Transfers, Excursions & Activities | AgadirToursHub";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: title, template: "%s | AgadirToursHub" },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "Agadir airport transfer",
    "private transfers in Agadir",
    "Agadir private driver",
    "excursions from Agadir",
    "things to do in Agadir",
    "Taghazout transfer",
  ],
  alternates: {
    canonical: "/",
    languages: languageAlternates("/", siteConfig.url),
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: siteConfig.name,
    title,
    description: siteConfig.description,
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image", title, description: siteConfig.description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#06243d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={defaultLocale.hrefLang} dir={defaultLocale.dir} className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
