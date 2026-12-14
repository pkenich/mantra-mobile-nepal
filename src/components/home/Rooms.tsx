import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/en";
import { fill } from "@/i18n/dictionaries";
import { fromPrice, phoneTransitionName, productsInRoom, rooms, type Product } from "@/lib/catalogue";
import { formatNPR } from "@/lib/format";
import { Phone } from "@/components/ds/Phone";
import { Kicker, Price } from "@/components/ds/primitives";
import { RoomsTrack } from "./RoomsTrack";
import s from "./home.module.css";

/** One phone standing in a room: art, serif name, copper price. */
function Exhibit({
  p,
  lang,
  width,
  rotate = 0,
  className,
  transition = true,
}: {
  p: Product;
  lang: Locale;
  width: number;
  rotate?: number;
  className?: string;
  transition?: boolean;
}) {
  const art = <Phone slug={p.slug} finishId={p.finishes[0].id} kind={p.kind} finish={p.finishes[0].body} width={width} rotate={rotate} sizes="200px" />;
  return (
    <Link href={`/${lang}/phones/${p.slug}`} className={`${s.exhibit} ${className ?? ""}`}>
      {transition ? (
        <ViewTransition name={phoneTransitionName(p.slug)} share="morph" default="none">
          {art}
        </ViewTransition>
      ) : (
        art
      )}
      <span className={s.exhibitName}>{p.shortName}</span>
      <Price paisa={fromPrice(p)} className={s.exhibitPrice} />
    </Link>
  );
}

function Room({
  numeral,
  title,
  roomLabel,
  variant,
  foot,
  children,
}: {
  numeral: string;
  title: string;
  roomLabel: string;
  variant: "i" | "ii" | "iii" | "iv";
  foot: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className={`${s.room} ${s[`room_${variant}`]}`} aria-label={`${roomLabel} ${numeral}, ${title}`}>
      <span className={s.roomNumeral} aria-hidden="true">
        {numeral}
      </span>
      <div className={s.roomHead}>
        <Kicker>
          {roomLabel} {numeral}
        </Kicker>
        <h3 className={s.roomTitle}>{title}</h3>
      </div>
      <div className={s.roomStage}>{children}</div>
      <div className={s.roomFoot}>{foot}</div>
    </li>
  );
}

export function Rooms({ lang, t }: { lang: Locale; t: Dict }) {
  const apple = productsInRoom("apple");
  const samsung = productsInRoom("samsung");
  const google = productsInRoom("google");
  const other = productsInRoom("other");
  const r = t.home.rooms;
  const L = (id: string) => `/${lang}/rooms/${id}`;
  const enter = (id: string, title: string) => (
    <Link href={L(id)} className={s.roomEnter}>
      <span className={s.desktopInline}>{fill(r.enter, { room: title })}</span>
      <span className={s.mobileInline}>{r.enterShort}</span> →
    </Link>
  );
  const from = (ps: Product[]) => `${t.price.from} ${formatNPR(Math.min(...ps.map(fromPrice)))}`;

  return (
    <section id="rooms" className={s.rooms} aria-labelledby="rooms-title" data-altitude="2860|Lukla|19:40">
      <div className={s.roomsHeader}>
        <h2 id="rooms-title" className={s.roomsTitle}>
          {r.title} <em>{r.titleAccent}</em>
        </h2>
      </div>
      <RoomsTrack
        total={rooms.length}
        indicatorTemplate={r.indicator}
        prevLabel={t.a11y.previous}
        nextLabel={t.a11y.next}
        makers="Apple · Samsung · Google · Other"
      >
        <Room
          numeral="I"
          title="iPhone"
          roomLabel={t.label.room}
          variant="i"
          foot={
            <>
              <span className={s.desktopInline}>{r.iphoneFoot}</span>
              <span className={s.mobileInline}>{fill(r.models, { n: apple.length })}</span>
              {enter("apple", "iPhone")}
            </>
          }
        >
          {apple.map((p, i) => (
            <Exhibit
              key={p.slug}
              p={p}
              lang={lang}
              width={[150, 138, 132, 130][i] ?? 130}
              className={i > 1 ? s.desktopOnlyFlex : undefined}
              // The hero already carries the 17 Pro Max's transition name; names must be unique per page.
              transition={p.slug !== "iphone-17-pro-max"}
            />
          ))}
        </Room>

        <Room
          numeral="II"
          title="Samsung Galaxy"
          roomLabel={t.label.room}
          variant="ii"
          foot={
            <>
              <span>{samsung.map((p) => p.shortName).join(" · ")}</span>
              <span className={s.footPrice}>{from(samsung)}</span>
            </>
          }
        >
          {samsung.map((p) => (
            <Exhibit
              key={p.slug}
              p={p}
              lang={lang}
              width={p.kind === "fold" ? 170 : p.kind === "flip" ? 96 : 118}
              className={p.kind === "fold" ? s.exhibitFold : undefined}
            />
          ))}
        </Room>

        <Room
          numeral="III"
          title="Google Pixel"
          roomLabel={t.label.room}
          variant="iii"
          foot={
            <>
              <span>{google.map((p) => p.shortName).join(" · ")}</span>
              <span className={s.footPrice}>{from(google)}</span>
            </>
          }
        >
          <div className={s.pixelLying}>
            <Exhibit p={google[0]} lang={lang} width={128} rotate={-90} />
          </div>
        </Room>

        <Room
          numeral="IV"
          title={rooms[3].title}
          roomLabel={t.label.room}
          variant="iv"
          foot={
            <>
              <span>{r.rotating}</span>
              <Link href={L("other")} className={s.roomEnter}>
                {r.enterShort} →
              </Link>
            </>
          }
        >
          <ul className={s.otherList}>
            {other.map((p) => (
              <li key={p.slug}>
                <Link href={`/${lang}/phones/${p.slug}`}>
                  <span className={s.otherBrand}>{p.brand}</span>
                  <span className={s.otherName}>{p.shortName}</span>
                  <Price paisa={fromPrice(p)} />
                </Link>
              </li>
            ))}
          </ul>
        </Room>
      </RoomsTrack>
    </section>
  );
}
