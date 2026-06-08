import type { NextRequest } from "next/server";
import { ensureCanDelete, handleRouteError, ok, created, unauthorized } from "@/lib/http";
import { getSessionFromRequest } from "@/lib/auth";
import { CategoryService } from "@/services/category.service";

export async function GET(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const service = new CategoryService();
    const data = await service.list(request.nextUrl.searchParams.get("search") ?? undefined);
    return ok(data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const service = new CategoryService();
    return created(await service.create(await request.json()));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();
  const permissionError = ensureCanDelete(user);
  if (permissionError) return permissionError;

  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) throw new Error("Thiếu id");
    const service = new CategoryService();
    await service.delete(id);
    return ok(true);
  } catch (error) {
    return handleRouteError(error);
  }
}
