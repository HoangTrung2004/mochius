import type { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { handleRouteError, ok, unauthorized } from "@/lib/http";
import { DashboardService } from "@/services/dashboard.service";

export async function GET(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const service = new DashboardService();
    return ok(await service.getDashboard());
  } catch (error) {
    return handleRouteError(error);
  }
}
