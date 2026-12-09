import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const isAdmin = request.nextUrl.pathname.startsWith("/admin");
  const isAdminLogin = request.nextUrl.pathname === "/admin/login";
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const sandboxAdmin = process.env.NODE_ENV === "development" && process.env.ADMIN_SANDBOX_MODE !== "false";
  if (!url || !key)
    return (request.nextUrl.pathname.startsWith("/member") && !sandboxAdmin) || (isAdmin && !isAdminLogin && !sandboxAdmin)
      ? NextResponse.redirect(new URL(isAdmin ? "/admin/login" : "/login", request.url))
      : response;
  const db = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(values) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user && (request.nextUrl.pathname.startsWith("/member") || (isAdmin && !isAdminLogin))) {
    const redirect = NextResponse.redirect(new URL(isAdmin ? "/admin/login" : "/login", request.url));
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  }
  return response;
}
export const config = { matcher: ["/member/:path*", "/login", "/admin/:path*"] };
