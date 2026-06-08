import { NextResponse } from "next/server";
import { SESSION_COOKIE, shouldUseSecureCookies } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ data: true });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookies(),
    path: "/",
    maxAge: 0
  });
  return response;
}
