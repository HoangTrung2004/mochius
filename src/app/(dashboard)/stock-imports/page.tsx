import { StockImportsPage } from "@/features/stock-imports/stock-imports-page";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Nhập kho",
  "Tạo phiếu nhập kho, cập nhật tồn kho và ghi nhận lịch sử nhập hàng."
);

export default function Page() {
  return <StockImportsPage />;
}
