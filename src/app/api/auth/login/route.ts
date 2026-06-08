import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, shouldUseSecureCookies } from "@/lib/auth";
import { handleRouteError } from "@/lib/http";
import { AuthService } from "@/services/auth.service";

export async function POST(request: NextRequest) {
  try {
    const authService = new AuthService();
    const { user, token } = await authService.login(await request.json());
    const response = NextResponse.json({ data: user });

    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: shouldUseSecureCookies(),
      path: "/",
      maxAge: 60 * 60 * 8
    });

    return response;
  } catch (error) {
    return handleRouteError(error);
  }
}
