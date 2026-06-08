import type { NextRequest } from "next/server";
import { ensureCanDelete, handleRouteError, ok, unauthorized } from "@/lib/http";
import { getSessionFromRequest } from "@/lib/auth";
import { SupplierService } from "@/services/supplier.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const { id } = await context.params;
    const service = new SupplierService();
    return ok(await service.update(id, await request.json()));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();
  const permissionError = ensureCanDelete(user);
  if (permissionError) return permissionError;

  try {
    const { id } = await context.params;
    const service = new SupplierService();
    await service.delete(id);
    return ok(true);
  } catch (error) {
    return handleRouteError(error);
  }
}
