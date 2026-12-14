import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { listPayments, listReports } from "@/lib/admin-data";
import { isConfigured } from "@/lib/connectips/config";
import { yesterdayNpt } from "@/lib/payments";
import { Tag } from "@/components/ds/primitives";
import { reconcileAction, runChecksAction } from "../actions";
import { npr, when } from "../fmt";
import s from "../admin.module.css";

const FILTERS = ["", "initiated", "pending", "success", "failed", "abandoned", "error"];

async function Payments({ searchParams }: { searchParams: PageProps<"/admin/payments">["searchParams"] }) {
  await connection();
  await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const pays = listPayments(status || undefined);
  const reports = listReports();
  return (
    <>
      <p className={s.sub}>
        connectIPS is {isConfigured() ? "configured" : <strong className={s.flag}>not configured: set the CONNECTIPS_* variables</strong>}. Orders are marked paid only after the
        validation API confirms the same TXNID and amount.
      </p>
      <div className={s.row}>
        <form action={runChecksAction}>
          <button className={s.chip}>Run due re-checks now</button>
        </form>
        <form action={reconcileAction} className={s.row}>
          <input name="day" className={s.inlineInput} style={{ width: 130 }} defaultValue={yesterdayNpt()} aria-label="Day to reconcile" />
          <button className={s.chip}>Reconcile day</button>
        </form>
      </div>
      <nav className={s.chips} aria-label="Filter by status">
        {FILTERS.map((f) => (
          <Link key={f} className={s.chip} aria-current={f === status} href={f ? `/admin/payments?status=${f}` : "/admin/payments"}>
            {f || "all"}
          </Link>
        ))}
      </nav>
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>TXNID</th>
              <th>Order</th>
              <th>Started</th>
              <th>Status</th>
              <th>Returned</th>
              <th>Gateway said</th>
              <th>Next check</th>
              <th className={s.right}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {pays.map((p) => (
              <tr key={p.txn_id}>
                <td className={s.mono}>{p.txn_id}</td>
                <td className={s.mono}>
                  <Link href={`/admin/orders/${p.order_id}`}>{p.order_code}</Link>
                </td>
                <td className={s.mono}>{when(p.created_at)}</td>
                <td>
                  <Tag tone={p.status === "success" ? "ok" : p.status === "error" ? "error" : p.status === "pending" || p.status === "initiated" ? "warn" : "neutral"}>{p.status}</Tag>
                </td>
                <td>{p.returned ?? "—"}</td>
                <td className={s.muted}>{p.status_desc ?? "—"}</td>
                <td className={s.mono}>{when(p.next_check_at)}</td>
                <td className={`${s.mono} ${s.right}`}>{npr(p.amount_paisa)}</td>
              </tr>
            ))}
            {!pays.length ? (
              <tr>
                <td colSpan={8} className={s.muted}>
                  No payments.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <h2 className={s.h2}>Daily reconciliation</h2>
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Day (NPT)</th>
              <th>Run</th>
              <th>Checked</th>
              <th>Mismatches</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td className={s.mono}>{r.day}</td>
                <td className={s.mono}>{when(r.run_at)}</td>
                <td className={s.mono}>{r.checked}</td>
                <td className={s.mono}>{r.mismatches ? <span className={s.flag}>{r.mismatches}</span> : 0}</td>
                <td className={s.muted} style={{ whiteSpace: "normal" }}>
                  {(JSON.parse(r.detail) as { txnId: string; order: string; ours: string; theirs: string; action: string }[])
                    .map((m) => `${m.order} ${m.txnId}: ours ${m.ours}, theirs ${m.theirs} → ${m.action}`)
                    .join("; ") || "All matched"}
                </td>
              </tr>
            ))}
            {!reports.length ? (
              <tr>
                <td colSpan={5} className={s.muted}>
                  No reconciliation has run yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function PaymentsPage({ searchParams }: PageProps<"/admin/payments">) {
  return (
    <>
      <h1 className={s.h1}>Payments</h1>
      <Suspense fallback={<p className={s.muted}>Loading…</p>}>
        <Payments searchParams={searchParams} />
      </Suspense>
    </>
  );
}
