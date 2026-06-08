import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { AuthUser } from "@/types/entities";

export function ok<T>(data: T) {
  return NextResponse.json({ data });
}

export function created<T>(data: T) {
  return NextResponse.json({ data }, { status: 201 });
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function unauthorized() {
  return NextResponse.json({ error: "Bạn cần đăng nhập để tiếp tục" }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ error: "Bạn không có quyền thực hiện thao tác này" }, { status: 403 });
}

export function ensureCanDelete(user: AuthUser) {
  if (user.role !== "ADMIN") {
    return forbidden();
  }
  return null;
}

export function handleRouteError(error: unknown) {
  if (error instanceof ZodError) {
    return badRequest(error.errors[0]?.message ?? "Dữ liệu không hợp lệ");
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return badRequest("Dữ liệu đã tồn tại, vui lòng kiểm tra mã hoặc tên duy nhất");
    }
    if (error.code === "P2003") {
      return badRequest("Dữ liệu đang được tham chiếu bởi nghiệp vụ khác");
    }
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Không tìm thấy dữ liệu" }, { status: 404 });
    }
  }

  const message = error instanceof Error ? error.message : "Có lỗi xảy ra";
  return NextResponse.json({ error: message }, { status: 500 });
}
