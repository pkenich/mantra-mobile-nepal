import { connection } from "next/server";
import { getProduct } from "@/lib/catalogue";
import { availableFor } from "@/lib/db";

/** Live availability per finish and storage, for the product page. */
export async function GET(_req: Request, ctx: RouteContext<"/api/stock/[slug]">) {
  await connection();
  const { slug } = await ctx.params;
  if (!getProduct(slug)) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json({ stock: availableFor(slug) }, { headers: { "Cache-Control": "no-store" } });
}
