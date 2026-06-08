import { ReportsPage } from "@/features/reports/reports-page";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Báo cáo",
  "Báo cáo tồn kho, nhập kho, đơn hàng, doanh thu và sản phẩm bán chạy."
);

export default function Page() {
  return <ReportsPage />;
}
