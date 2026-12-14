"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { logIn, logOut, requireAdmin } from "@/lib/admin-auth";
import { addImei, assignImei, sellOrderImeis, setMdms, setOnHand, unassignImei } from "@/lib/admin-data";
import { getOrderById, releaseOrder, setStatus } from "@/lib/orders";
import { checkPayment, reconcileDay, runDueChecks, yesterdayNpt } from "@/lib/payments";
import { logEvent } from "@/lib/db";

export async function loginAction(_prev: { error: boolean }, fd: FormData) {
  if (!(await logIn(String(fd.get("password") ?? "")))) return { error: true };
  redirect("/admin");
}

export async function logoutAction() {
  await logOut();
  redirect("/admin/login");
}

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function setStockAction(fd: FormData) {
  await requireAdmin();
  setOnHand(str(fd, "slug"), str(fd, "finishId"), Number(fd.get("gb")), Number(fd.get("onHand")));
  refresh();
}

export type ImeiState = { error?: string; ok?: string };
export async function addImeiAction(_prev: ImeiState, fd: FormData): Promise<ImeiState> {
  await requireAdmin();
  const [slug, finishId, gb] = str(fd, "variant").split("|");
  try {
    addImei({ imei: str(fd, "imei"), imei2: str(fd, "imei2") || undefined, slug, finishId, gb: Number(gb) });
    refresh();
    return { ok: str(fd, "imei") };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not add" };
  }
}

export async function mdmsAction(fd: FormData) {
  await requireAdmin();
  setMdms(str(fd, "imei"), fd.get("registered") === "1");
  refresh();
}

export async function assignImeiAction(fd: FormData) {
  await requireAdmin();
  assignImei(str(fd, "imei"), Number(fd.get("orderId")));
  refresh();
}

export async function unassignImeiAction(fd: FormData) {
  await requireAdmin();
  unassignImei(str(fd, "imei"));
  refresh();
}

export async function orderStatusAction(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("orderId"));
  const to = str(fd, "to");
  const o = getOrderById(id);
  if (!o) return;
  if (to === "cancel") releaseOrder(id, "cancelled", "cancelled by admin");
  else if (to === "dispatched" && o.status === "paid") {
    sellOrderImeis(id);
    setStatus(id, "dispatched");
  } else if (to === "delivered" && o.status === "dispatched") setStatus(id, "delivered");
  else if (to === "refunded" && ["paid", "dispatched", "delivered"].includes(o.status)) setStatus(id, "refunded", str(fd, "note") || undefined);
  refresh();
}

export async function noteAction(fd: FormData) {
  await requireAdmin();
  const note = str(fd, "note").slice(0, 500);
  if (note) logEvent(Number(fd.get("orderId")), "note", note);
  refresh();
}

export async function recheckAction(fd: FormData) {
  await requireAdmin();
  await checkPayment(str(fd, "txnId"), "admin");
  refresh();
}

export async function runChecksAction() {
  await requireAdmin();
  await runDueChecks();
  refresh();
}

export async function reconcileAction(fd: FormData) {
  await requireAdmin();
  const day = str(fd, "day");
  await reconcileDay(/^\d{4}-\d{2}-\d{2}$/.test(day) ? day : yesterdayNpt());
  refresh();
}
