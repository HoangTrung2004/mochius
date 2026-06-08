import type { NextRequest } from "next/server";
import { created, handleRouteError, ok, unauthorized } from "@/lib/http";
import { getSessionFromRequest } from "@/lib/auth";
import { endOfDay, parseOptionalDate } from "@/services/date-range";
import { OrderService } from "@/services/order.service";
import type { OrderSource, OrderStatus } from "@/types/entities";

export async function GET(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const source = request.nextUrl.searchParams.get("source") as OrderSource | null;
    const status = request.nextUrl.searchParams.get("status") as OrderStatus | null;
    const to = parseOptionalDate(request.nextUrl.searchParams.get("to"));
    const service = new OrderService();
    return ok(
      await service.list({
        source: source ?? undefined,
        status: status ?? undefined,
        from: parseOptionalDate(request.nextUrl.searchParams.get("from")),
        to: to ? endOfDay(to) : undefined
      })
    );
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const service = new OrderService();
    return created(await service.create(await request.json()));
  } catch (error) {
    return handleRouteError(error);
  }
}
