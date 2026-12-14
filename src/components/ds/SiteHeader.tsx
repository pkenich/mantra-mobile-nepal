"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { switchLocalePath, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/en";
import { useCartCount } from "@/lib/cart";
import { Wordmark } from "./layout";
import s from "./layout.module.css";

type NavItem = { href: string; label: string };

/** The header, reading the current path (for the language switch and the current-page mark). */
export function SiteHeader({ lang, t }: { lang: Locale; t: Dict }) {
  const pathname = usePathname() ?? `/${lang}`;
  return <SiteHeaderShell lang={lang} t={t} pathname={pathname} />;
}

/** Also the Suspense fallback on per-request pages, where the path is only known at runtime. */
export function SiteHeaderShell({ lang, t, pathname }: { lang: Locale; t: Dict; pathname: string }) {
  const cartCount = useCartCount();
  const [scrolled, setScrolled] = useState(false);
  // The menu is open for the path it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (v: boolean) => setOpenOn(v ? pathname : null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const nav: NavItem[] = [
    { href: `/${lang}/rooms/apple`, label: t.nav.iphone },
    { href: `/${lang}/rooms/samsung`, label: t.nav.samsung },
    { href: `/${lang}/rooms/google`, label: t.nav.pixel },
    { href: `/${lang}/rooms/other`, label: t.nav.other },
    { href: `/${lang}#true-size`, label: t.nav.trueSize },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Drawer: lock scroll, close on Escape, move focus in and back out.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    document.addEventListener("keydown", onKey);
    const trigger = menuButton.current;
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open]);

  const other: Locale = lang === "en" ? "ne" : "en";
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className={s.header} data-scrolled={scrolled}>
        <nav className={s.navDesktop} aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={isCurrent(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <Wordmark lang={lang} />
        <div className={s.headerTools}>
          <Link
            href={switchLocalePath(pathname, "en")}
            hrefLang="en"
            lang="en"
            className={`${s.toolLink} ${s.desktopOnly}`}
            aria-current={lang === "en" ? "true" : undefined}
          >
            EN
          </Link>
          <Link
            href={switchLocalePath(pathname, "ne")}
            hrefLang="ne"
            lang="ne"
            className={`${s.toolLink} ${s.deva} ${s.desktopOnly}`}
            aria-current={lang === "ne" ? "true" : undefined}
          >
            नेपाली
          </Link>
          <Link
            href={switchLocalePath(pathname, other)}
            hrefLang={other}
            lang={other}
            className={`${s.toolLink} ${other === "ne" ? s.deva : ""} ${s.mobileOnly}`}
          >
            {t.lang.short[other]}
          </Link>
          <Link href={`/${lang}/cart`} className={s.toolLink} aria-label={`${t.nav.cart}, ${cartCount}`}>
            <span className={s.desktopOnly}>{t.nav.cart}&nbsp;</span>
            <span className="num">{cartCount}</span>
          </Link>
          <button
            ref={menuButton}
            type="button"
            className={`${s.toolLink} ${s.mobileOnly}`}
            aria-label={t.a11y.openMenu}
            aria-expanded={open}
            aria-controls="site-drawer"
            onClick={() => setOpen(true)}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
              <path d="M4 8h16M4 16h16" />
            </svg>
          </button>
        </div>
      </header>

      {open ? (
        <div id="site-drawer" className={s.drawer} role="dialog" aria-modal="true" aria-label="Menu">
          <div className={s.drawerTop}>
            <Wordmark lang={lang} />
            <button ref={closeButton} type="button" className={s.toolLink} aria-label={t.a11y.closeMenu} onClick={() => setOpen(false)}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <nav className={s.drawerNav} aria-label="Main">
            {nav.map((n) => (
              <Link key={n.href} href={n.href}>
                {n.label}
              </Link>
            ))}
            <Link href={`/${lang}/find-my-phone`}>{t.nav.findMyPhone}</Link>
            <Link href={`/${lang}/orders/track`}>{t.nav.track}</Link>
          </nav>
        </div>
      ) : null}
    </>
  );
}
