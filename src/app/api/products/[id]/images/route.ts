import type { NextRequest } from "next/server";
import { badRequest, handleRouteError, ok, unauthorized } from "@/lib/http";
import { getSessionFromRequest } from "@/lib/auth";
import { ProductService } from "@/services/product.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function isFile(value: FormDataEntryValue): value is File {
  return typeof value !== "string";
}

export async function POST(request: NextRequest, context: RouteContext) {
  const user = await getSessionFromRequest(request);
  if (!user) return unauthorized();

  try {
    const { id } = await context.params;
    const formData = await request.formData();
    const files = formData.getAll("files").filter(isFile);
    if (!files.length) {
      return badRequest("Vui lòng chọn ít nhất một ảnh");
    }

    const rawMainIndex = formData.get("mainIndex");
    const mainIndex = typeof rawMainIndex === "string" ? Number(rawMainIndex) : undefined;
    const service = new ProductService();
    return ok(await service.uploadImages(id, files, Number.isFinite(mainIndex) ? mainIndex : undefined));
  } catch (error) {
    return handleRouteError(error);
  }
}
