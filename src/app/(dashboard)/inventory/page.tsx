import { InventoryPage } from "@/features/inventory/inventory-page";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Tồn kho",
  "Theo dõi lịch sử nhập, xuất và điều chỉnh tồn kho theo sản phẩm."
);

export default function Page() {
  return <InventoryPage />;
}
