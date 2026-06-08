import type { Metadata, Viewport } from "next";
import { appSeo } from "@/lib/metadata";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(appSeo.url),
  applicationName: appSeo.name,
  title: {
    default: appSeo.title,
    template: `%s | ${appSeo.name}`
  },
  description: appSeo.description,
  keywords: [
    "MoChiUS",
    "quản lý kho",
    "quản lý tồn kho",
    "nhập kho",
    "đơn hàng offline",
    "TikTok Shop",
    "ERP"
  ],
  authors: [{ name: "MoChiUS" }],
  creator: "MoChiUS",
  publisher: "MoChiUS",
  manifest: "/manifest.webmanifest",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true
    }
  },
  openGraph: {
    title: appSeo.title,
    description: appSeo.description,
    url: "/",
    siteName: appSeo.name,
    locale: "vi_VN",
    type: "website"
  },
  twitter: {
    card: "summary",
    title: appSeo.title,
    description: appSeo.description
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a"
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
