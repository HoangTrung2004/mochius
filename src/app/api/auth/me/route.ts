import type { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { ok, unauthorized } from "@/lib/http";

export async function GET(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) {
    return unauthorized();
  }

  return ok(user);
}
