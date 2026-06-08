import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { LoginPage } from "@/features/auth/login-page";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Đăng nhập",
  "Đăng nhập hệ thống quản lý kho và đơn hàng MoChiUS."
);

export default async function Page() {
  const user = await getSessionFromCookies();
  if (user) {
    redirect("/dashboard");
  }

  return <LoginPage />;
}
