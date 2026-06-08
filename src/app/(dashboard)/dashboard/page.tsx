import { DashboardPage } from "@/features/dashboard/dashboard-page";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Dashboard",
  "Tổng quan sản phẩm, tồn kho, đơn hàng và doanh thu của MoChiUS."
);

export default function Page() {
  return <DashboardPage />;
}
