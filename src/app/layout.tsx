import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MoChiUS Inventory",
  description: "ERP quản lý kho, nhập xuất và đơn hàng cho MoChiUS"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
