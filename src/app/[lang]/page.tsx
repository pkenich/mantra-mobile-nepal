import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { allProducts, fromPrice } from "@/lib/catalogue";
import { finishes } from "@/lib/finishes";
import { siteUrl } from "@/lib/site";
import { DhakaBand } from "@/components/ds/atmosphere";
import { Opening } from "@/components/home/Opening";
import { Hero } from "@/components/home/Hero";
import { Rooms } from "@/components/home/Rooms";
import { ColourMood, type MoodOption } from "@/components/home/ColourMood";
import { TrueSize, type SizeModel } from "@/components/home/TrueSize";
import { CameraWall } from "@/components/home/CameraWall";
import { Trust } from "@/components/home/Trust";
import { Delivery } from "@/components/home/Delivery";
import { Altimeter } from "@/components/home/Altimeter";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: { absolute: `${t.meta.siteName} · ${t.home.metaTitle}` },
    description: t.meta.tagline,
    alternates: { canonical: `/${lang}`, languages: { "en-NP": "/en", "ne-NP": "/ne", "x-default": "/en" } },
  };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const products = allProducts();
  const bySlug = (slug: string) => products.find((p) => p.slug === slug)!;

  // Colour Mood: five finishes across three makers.
  const moodPicks: [keyof typeof finishes, string][] = [
    ["cosmicOrange", "iphone-17-pro-max"],
    ["deepBlue", "iphone-17-pro"],
    ["titaniumSilverblue", "galaxy-s26-ultra"],
    ["obsidian", "pixel-10-pro"],
    ["lavender", "iphone-17"],
  ];
  const moodOptions: MoodOption[] = moodPicks.map(([fk, slug]) => {
    const p = bySlug(slug);
    const f = finishes[fk];
    return { id: f.id, slug: p.slug, name: f.name, body: f.body, mood: f.mood, model: p.name, kind: p.kind, pricePaisa: fromPrice(p), href: `/${lang}/phones/${p.slug}` };
  });

  // True size: phones with a single body (folds are compared folded).
  const sizeModels: SizeModel[] = ["iphone-17-pro-max", "iphone-17-pro", "iphone-air", "iphone-17", "galaxy-s26-ultra", "galaxy-z-flip7", "pixel-10-pro"].map((slug) => {
    const p = bySlug(slug);
    return { slug, finishId: p.finishes[0].id, name: p.name, kind: p.kind, body: p.finishes[0].body, h: p.dimensionsMm.h, w: p.dimensionsMm.w, note: p.dimensionsMm.note };
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: t.meta.siteName,
    description: t.meta.tagline,
    url: `${siteUrl}/${lang}`,
    currenciesAccepted: "NPR",
    areaServed: { "@type": "Country", name: "Nepal" },
    makesOffer: products.map((p) => ({
      "@type": "Offer",
      price: (fromPrice(p) / 100).toFixed(2),
      priceCurrency: "NPR",
      itemOffered: { "@type": "Product", name: p.name, brand: { "@type": "Brand", name: p.brand }, url: `${siteUrl}/${lang}/phones/${p.slug}` },
    })),
  };

  return (
    <>
      <Opening skipLabel={t.home.opening.skip} label={t.home.opening.label} />
      <Hero lang={lang} t={t} />
      <DhakaBand />
      <Rooms lang={lang} t={t} />
      <ColourMood options={moodOptions} t={{ ...t.home.mood, from: t.price.from, inclVat: t.price.inclVat }} />
      <TrueSize models={sizeModels} t={t.home.trueSize} />
      <CameraWall t={t.home.camera} />
      <DhakaBand />
      <Trust t={t} />
      <Delivery lang={lang} t={t.home.delivery} />
      <Altimeter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
