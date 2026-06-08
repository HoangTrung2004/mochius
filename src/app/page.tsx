import { redirect } from "next/navigation";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "MoChiUS ERP",
  "Hệ thống quản lý kho, nhập xuất và đơn hàng cho MoChiUS."
);

export default function HomePage() {
  redirect("/dashboard");
}
