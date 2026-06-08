import { CategoriesPage } from "@/features/categories/categories-page";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Danh mục",
  "Quản lý danh mục sản phẩm trong hệ thống kho MoChiUS."
);

export default function Page() {
  return <CategoriesPage />;
}
