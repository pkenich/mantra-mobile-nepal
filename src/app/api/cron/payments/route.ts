import { connection } from "next/server";
import { runDueChecks } from "@/lib/payments";
import { cronAllowed } from "../auth";

/** Every 5 minutes: re-check unresolved connectIPS attempts and release lapsed holds. */
export async function GET(req: Request) {
  await connection();
  if (!cronAllowed(req)) return new Response("Unauthorized", { status: 401 });
  return Response.json(await runDueChecks());
}
