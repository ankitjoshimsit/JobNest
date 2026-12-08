import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (
    pathname === "/recruiter/login" ||
    pathname === "/recruiter/register" ||
    pathname === "/" ||
     pathname === "/login" ||
    pathname === "/register" 
  ) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/recruiter")) {
    if (!request.cookies.get("recruiter-auth")?.value) {
      return NextResponse.redirect(new URL("/recruiter/login", request.url));
    }
  } else if (!request.cookies.get("auth")?.value) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/recruiter/login/:path+"],
};