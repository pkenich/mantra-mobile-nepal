import { connection } from "next/server";
import { handleReturn } from "../returned";

export async function GET(req: Request) {
  await connection();
  return handleReturn(req, "failure");
}
export async function POST(req: Request) {
  await connection();
  return handleReturn(req, "failure");
}
