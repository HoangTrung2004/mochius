import type { Metadata } from "next";

export const appSeo = {
  name: "MoChiUS ERP",
  title: "MoChiUS ERP | Quản lý kho và đơn hàng",
  description:
    "Hệ thống quản lý kho, nhập xuất, tồn kho, đơn Offline và TikTok Shop cho MoChiUS.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
};

export function createPageMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: {
      title: `${title} | ${appSeo.name}`,
      description,
      siteName: appSeo.name,
      locale: "vi_VN",
      type: "website"
    },
    twitter: {
      card: "summary",
      title: `${title} | ${appSeo.name}`,
      description
    }
  };
}
