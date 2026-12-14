import { formatNPR } from "@/lib/format";

/** "14 Dec 19:40" in Nepal time. */
export const when = (ms: number | null | undefined) =>
  ms
    ? new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kathmandu", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(ms)
    : "—";
export const npr = (p: number) => formatNPR(p);
