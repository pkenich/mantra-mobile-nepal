import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * One shared admin password (ADMIN_PASSWORD) and a signed, HTTP-only session cookie
 * (HMAC with ADMIN_SESSION_SECRET). Every admin page AND every admin server action calls
 * requireAdmin(): server actions are public endpoints, so the check can't live only in a layout.
 * Replace with per-person accounts before more than one or two people use the admin.
 */
const COOKIE = "mmn_admin";
const TTL_MS = 12 * 3_600_000;

const secret = () => {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("ADMIN_SESSION_SECRET must be set (32+ characters)");
  return s;
};
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export const adminConfigured = () => !!process.env.ADMIN_PASSWORD && (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= 32;

export async function isAdmin(): Promise<boolean> {
  if (!adminConfigured()) return false;
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const [exp, mac] = v.split(".");
  return !!exp && !!mac && Number(exp) > Date.now() && safeEqual(mac, sign(exp));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function logIn(password: string): Promise<boolean> {
  const want = process.env.ADMIN_PASSWORD;
  // Same work whether or not the password is right, then a pause to slow guessing.
  const ok = !!want && adminConfigured() && safeEqual(sign(password), sign(want));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800));
    return false;
  }
  const exp = String(Date.now() + TTL_MS);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: TTL_MS / 1000,
  });
  return true;
}

export async function logOut() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}
