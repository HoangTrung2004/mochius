import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { LoginPage } from "@/features/auth/login-page";

export default async function Page() {
  const user = await getSessionFromCookies();
  if (user) {
    redirect("/dashboard");
  }

  return <LoginPage />;
}
