import { OrdersPage } from "@/features/orders/orders-page";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Đơn hàng",
  "Quản lý đơn Offline và TikTok Shop, tự động tính tiền và trừ tồn kho."
);

export default function Page() {
  return <OrdersPage />;
}
