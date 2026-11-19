import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Kiểm tra nhanh cấu trúc và hạn sử dụng (exp) của JWT ở Edge Middleware.
 * Việc xác thực chữ ký đầy đủ vẫn do Backend Spring Boot thực hiện.
 */
function isJwtTokenPresentAndNotExpired(token: string | undefined): boolean {
  if (!token || !token.trim()) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  try {
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payloadJson = atob(padded);
    const payload = JSON.parse(payloadJson);

    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get("access_token")?.value;

  if (!isJwtTokenPresentAndNotExpired(token)) {
    const { pathname, search } = request.nextUrl;
    const loginUrl = new URL("/dang-nhap", request.url);
    const redirectTarget = `${pathname}${search || ""}`;
    loginUrl.searchParams.set("redirect", redirectTarget);

    const response = NextResponse.redirect(loginUrl);
    // Nếu có cookie rác hoặc đã hết hạn thì xóa luôn
    if (token) {
      response.cookies.delete("access_token");
    }
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/gio-hang",
    "/gio-hang/:path*",
    "/don-hang",
    "/don-hang/:path*",
    "/thanh-toan",
    "/thanh-toan/:path*",
  ],
};
