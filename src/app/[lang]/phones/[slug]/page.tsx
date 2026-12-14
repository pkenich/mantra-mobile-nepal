import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { fill, getDictionary } from "@/i18n/dictionaries";
import { allProducts, fromPrice, getProduct, getRoom, totalStock } from "@/lib/catalogue";
import { fromPaisa } from "@/lib/format";
import { siteUrl, whatsapp } from "@/lib/site";
import { Kicker, SpecList } from "@/components/ds/primitives";
import { DhakaBand, Grain, Spotlight } from "@/components/ds/atmosphere";
import { ProductStage } from "./ProductStage";
import s from "./product.module.css";

export async function generateStaticParams() {
  return allProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/phones/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = getProduct(slug);
  if (!hasLocale(lang) || !p) return {};
  return {
    title: p.name,
    description: p.highlights[0],
    alternates: { canonical: `/${lang}/phones/${slug}`, languages: { "en-NP": `/en/phones/${slug}`, "ne-NP": `/ne/phones/${slug}` } },
  };
}

export default async function ProductPage({ params }: PageProps<"/[lang]/phones/[slug]">) {
  const { lang, slug } = await params;
  const p = getProduct(slug);
  if (!hasLocale(lang) || !p) notFound();
  const t = await getDictionary(lang);
  const room = getRoom(p.room)!;
  const { h, w, d } = p.dimensionsMm;
  const others = allProducts().filter((o) => o.slug !== p.slug && o.room === p.room).slice(0, 1)[0] ?? allProducts().find((o) => o.slug !== p.slug)!;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    brand: { "@type": "Brand", name: p.brand },
    description: p.highlights.join(" "),
    url: `${siteUrl}/${lang}/phones/${p.slug}`,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "NPR",
      lowPrice: fromPaisa(fromPrice(p)),
      highPrice: fromPaisa(Math.max(...p.storage.map((x) => x.pricePaisa))),
      availability: totalStock(p) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: t.meta.siteName },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className={s.top} aria-labelledby="product-title">
        <Spotlight />
        <nav className={s.crumbs} aria-label="Breadcrumb">
          <Link href={`/${lang}/rooms/${room.id}`}>
            {t.label.room} {room.numeral} · {room.title}
          </Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">{p.name}</span>
        </nav>
        <ProductStage lang={lang} product={p} t={t} whatsappHref={whatsapp.href} />
        <Grain />
      </section>

      <DhakaBand />

      <section className={s.details} aria-label={p.name}>
        <div className={s.highlights}>
          <Kicker>{t.product.highlights}</Kicker>
          <ol className={s.hlList}>
            {p.highlights.map((x, i) => (
              <li key={i}>
                <span className={s.hlNum} aria-hidden="true">
                  {["I", "II", "III", "IV", "V"][i]}
                </span>
                <p>{x}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className={s.specs}>
          <h2 className={s.h2}>{t.product.specs}</h2>
          <SpecList
            rows={[
              ...p.specs,
              [t.product.dimensions, `${h} × ${w} × ${d} mm`],
              [t.product.weight, `${p.weightG} g`],
            ]}
          />
          <p className={s.fine}>{t.product.placeholderData}</p>
        </div>

        <aside className={s.side}>
          <div className={s.block}>
            <h2 className={s.h3}>{t.product.warranty}</h2>
            <p className={s.body}>{fill(t.product.warrantyLine, { months: p.warranty.months, provider: p.warranty.provider })}</p>
          </div>
          <div className={s.block}>
            <h2 className={s.h3}>{t.product.inTheBox}</h2>
            <ul className={s.box}>
              {p.inTheBox.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div className={s.block}>
            <h2 className={s.h3}>{t.product.compare}</h2>
            <Link className={s.textLink} href={`/${lang}/compare?a=${p.slug}&b=${others.slug}`}>
              {p.shortName} / {others.shortName} →
            </Link>
            <Link className={s.textLink} href={`/${lang}/compare?a=${p.slug}`}>
              {t.product.compareWith} →
            </Link>
            <Link className={s.textLink} href={`/${lang}#true-size`}>
              {t.product.trueSize} →
            </Link>
          </div>
        </aside>
      </section>
    </>
  );
}
