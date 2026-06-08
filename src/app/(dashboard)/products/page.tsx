import { ProductsPage } from "@/features/products/products-page";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Sản phẩm",
  "Quản lý sản phẩm, giá bán, tồn kho và hình ảnh sản phẩm MoChiUS."
);

export default function Page() {
  return <ProductsPage />;
}
