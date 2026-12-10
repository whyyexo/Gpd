import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { DeferredBoot } from "@/components/DeferredBoot";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { PageTransition } from "@/components/PageTransition";
import { SiteHeader } from "@/components/SiteHeader";
import { getLocale } from "@/lib/i18n/locale";
import { getCachedMenuData } from "@/lib/menu/cached";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "GPD · Home",
    template: "%s · GPD",
  },
  description: "Passiondynamik",
  icons: {
    // Keep PNG/ICO only — the old icon.svg was ~400KB and slowed every page on mobile.
    icon: [
      {
        url: "/icon-light.png",
        type: "image/png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark.png",
        type: "image/png",
        media: "(prefers-color-scheme: dark)",
      },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [
      {
        url: "/apple-icon-light.png",
        sizes: "180x180",
        type: "image/png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/apple-icon-dark.png",
        sizes: "180x180",
        type: "image/png",
        media: "(prefers-color-scheme: dark)",
      },
    ],
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const { menuProjects, menuEvents, menuFormations } = await getCachedMenuData();

  return (
    <html lang={locale} className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col font-sans">
        <LocaleProvider locale={locale}>
          <DeferredBoot projectId="passiondynamik" />
          <div className="relative z-50">
            <SiteHeader projects={menuProjects} events={menuEvents} formations={menuFormations} />
          </div>
          <PageTransition>{children}</PageTransition>
        </LocaleProvider>
      </body>
    </html>
  );
}
