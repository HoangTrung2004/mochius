import type { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { handleRouteError, ok, unauthorized } from "@/lib/http";
import { endOfDay, parseOptionalDate } from "@/services/date-range";
import { InventoryService } from "@/services/inventory.service";

export async function GET(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const to = parseOptionalDate(request.nextUrl.searchParams.get("to"));
    const service = new InventoryService();
    return ok(
      await service.list({
        productId: request.nextUrl.searchParams.get("productId") ?? undefined,
        from: parseOptionalDate(request.nextUrl.searchParams.get("from")),
        to: to ? endOfDay(to) : undefined
      })
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
