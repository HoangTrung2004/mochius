import type { NextRequest } from "next/server";
import { created, handleRouteError, ok, unauthorized } from "@/lib/http";
import { getSessionFromRequest } from "@/lib/auth";
import { ProductService } from "@/services/product.service";
import type { ProductStatus } from "@/types/entities";

export async function GET(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const service = new ProductService();
    const status = request.nextUrl.searchParams.get("status") as ProductStatus | null;
    return ok(
      await service.list({
        search: request.nextUrl.searchParams.get("search") ?? undefined,
        categoryId: request.nextUrl.searchParams.get("categoryId") ?? undefined,
        status: status ?? undefined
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
    const service = new ProductService();
    return created(await service.create(await request.json()));
  } catch (error) {
    return handleRouteError(error);
  }
}
