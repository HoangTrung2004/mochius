import type { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { badRequest, handleRouteError, ok, unauthorized } from "@/lib/http";
import { ReportService } from "@/services/report.service";

export async function GET(request: NextRequest) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const type = request.nextUrl.searchParams.get("type");
    const service = new ReportService();

    if (type === "inventory") return ok(await service.inventoryReport());
    if (type === "imports") return ok(await service.importReport());
    if (type === "orders") return ok(await service.orderReport());
    if (type === "revenue") return ok(await service.revenueReport());
    if (type === "top-products") return ok(await service.topSellingProducts());

    return badRequest("Loại báo cáo không hợp lệ");
  } catch (error) {
    return handleRouteError(error);
  }
}
