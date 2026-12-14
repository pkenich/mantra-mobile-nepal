import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale, type Locale } from "@/i18n/config";

const LANG_COOKIE = "mmn_lang";

/** Pick a locale: saved choice first, then the browser's languages, then English. */
function pickLocale(req: NextRequest): Locale {
  const saved = req.cookies.get(LANG_COOKIE)?.value;
  if (saved && hasLocale(saved)) return saved;
  const accept = req.headers.get("accept-language") ?? "";
  const wanted = accept
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { lang: tag.toLowerCase().split("-")[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const w of wanted) if (hasLocale(w.lang)) return w.lang;
  return defaultLocale;
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1] ?? "";

  if (hasLocale(first)) {
    // Remember the language the visitor is reading in.
    const res = NextResponse.next();
    if (req.cookies.get(LANG_COOKIE)?.value !== first) {
      res.cookies.set(LANG_COOKIE, first, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    }
    return res;
  }

  const url = req.nextUrl.clone();
  url.pathname = `/${pickLocale(req)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes, the admin area and files with an extension.
  matcher: ["/((?!_next|api|admin|.*\\..*).*)"],
};
