import type { Metadata } from "next";
import Link from "next/link";
import { fontVariables } from "@/lib/fonts";
import { logoutAction } from "./actions";
import "../[lang]/globals.css";
import s from "./admin.module.css";

export const metadata: Metadata = { title: "Admin · Mantra Mobile Nepal", robots: { index: false, follow: false } };

const NAV = [
  ["/admin", "Orders"],
  ["/admin/payments", "Payments"],
  ["/admin/stock", "Stock"],
  ["/admin/imei", "IMEI"],
  ["/admin/products", "Products"],
] as const;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" className={fontVariables}>
      <body className={s.body}>
        <header className={s.bar}>
          <Link href="/admin" className={s.brand}>
            <em>Mantra</em> admin
          </Link>
          <nav className={s.nav} aria-label="Admin">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </nav>
          <form action={logoutAction}>
            <button className={s.linkButton}>Log out</button>
          </form>
        </header>
        <main className={s.main}>{children}</main>
      </body>
    </html>
  );
}
