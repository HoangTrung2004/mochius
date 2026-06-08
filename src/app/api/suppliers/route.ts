import type { NextRequest } from "next/server";
import { created, handleRouteError, ok, unauthorized } from "@/lib/http";
import { getSessionFromRequest } from "@/lib/auth";
import { SupplierService } from "@/services/supplier.service";

export async function GET(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const service = new SupplierService();
    return ok(await service.list(request.nextUrl.searchParams.get("search") ?? undefined));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const service = new SupplierService();
    return created(await service.create(await request.json()));
  } catch (error) {
    return handleRouteError(error);
  }
}
