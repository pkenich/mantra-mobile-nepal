import { connection } from "next/server";
import { reconcileDay, yesterdayNpt } from "@/lib/payments";
import { cronAllowed } from "../auth";

/** Daily: compare yesterday's (Nepal time) attempts with connectIPS. ?day=yyyy-mm-dd to re-run a day. */
export async function GET(req: Request) {
  await connection();
  if (!cronAllowed(req)) return new Response("Unauthorized", { status: 401 });
  const day = new URL(req.url).searchParams.get("day");
  return Response.json(await reconcileDay(day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : yesterdayNpt()));
}
