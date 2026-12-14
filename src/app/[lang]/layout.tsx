import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { fontVariables } from "@/lib/fonts";
import { hasLocale, htmlLang, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { MoodProvider } from "@/components/ds/interactive";
import { SiteHeader, SiteHeaderShell } from "@/components/ds/SiteHeader";
import { Suspense } from "react";
import { SummitFooter } from "@/components/ds/layout";
import { siteUrl, whatsapp } from "@/lib/site";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#07090D",
  colorScheme: "dark",
};

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t.meta.siteName, template: `%s · ${t.meta.siteName}` },
    description: t.meta.tagline,
    alternates: {
      canonical: `/${lang}`,
      languages: { "en-NP": "/en", "ne-NP": "/ne", "x-default": "/en" },
    },
    openGraph: { type: "website", siteName: t.meta.siteName, locale: htmlLang[lang].replace("-", "_") },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <html lang={htmlLang[lang]} className={fontVariables}>
      <body>
        <a className="skip-link" href="#main">
          {t.a11y.skipToContent}
        </a>
        <MoodProvider>
          <Suspense fallback={<SiteHeaderShell lang={lang} t={t} pathname={`/${lang}`} />}>
            <SiteHeader lang={lang} t={t} />
          </Suspense>
          <main id="main">{children}</main>
          <SummitFooter lang={lang} t={t} whatsapp={whatsapp} />
        </MoodProvider>
      </body>
    </html>
  );
}
