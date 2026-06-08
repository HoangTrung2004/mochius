import type { NextRequest } from "next/server";
import { created, handleRouteError, ok, unauthorized } from "@/lib/http";
import { getSessionFromRequest } from "@/lib/auth";
import { endOfDay, parseOptionalDate } from "@/services/date-range";
import { StockImportService } from "@/services/stock-import.service";

export async function GET(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const to = parseOptionalDate(request.nextUrl.searchParams.get("to"));
    const service = new StockImportService();
    return ok(
      await service.list({
        from: parseOptionalDate(request.nextUrl.searchParams.get("from")),
        to: to ? endOfDay(to) : undefined,
        supplierId: request.nextUrl.searchParams.get("supplierId") ?? undefined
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
    const service = new StockImportService();
    return created(await service.create(await request.json()));
  } catch (error) {
    return handleRouteError(error);
  }
}
