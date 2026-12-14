import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { Grid, Section } from "@/components/ds/layout";
import { Kicker } from "@/components/ds/primitives";

/** Temporary: the homepage is built in the next step. */
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <Section>
      <Grid style={{ rowGap: 20 }}>
        <div style={{ gridColumn: "1 / -1" }}>
          <Kicker>Under construction</Kicker>
        </div>
        <h1 style={{ gridColumn: "1 / -1", fontSize: "var(--fs-h1)" }}>
          The <em>Night Gallery</em> opens soon.
        </h1>
        <p style={{ gridColumn: "1 / -1" }}>
          <Link href={`/${lang}/design-system`}>See the design system →</Link>
        </p>
      </Grid>
    </Section>
  );
}
