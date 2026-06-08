import { SuppliersPage } from "@/features/suppliers/suppliers-page";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Nhà cung cấp",
  "Quản lý nhà cung cấp, thông tin liên hệ và nguồn nhập hàng MoChiUS."
);

export default function Page() {
  return <SuppliersPage />;
}
