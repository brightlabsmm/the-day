import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const INVITE_HOST = (() => {
  try {
    return process.env.NEXT_PUBLIC_INVITE_ORIGIN ? new URL(process.env.NEXT_PUBLIC_INVITE_ORIGIN).host : "";
  } catch {
    return "";
  }
})();
const SLUG_RE = /^\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;
const RESERVED = new Set(["admin", "w", "g", "api", "dev", "showcase", "pricing", "landing", "brand", "backgrounds", "new"]);
/** Paths an invitation page needs from its own host: its scripts, styles, fonts and images. */
const ASSET_RE = /^\/(?:_next\/|w\/|g\/|landing\/|backgrounds\/|brand\/|showcase\/posters\/|favicon|icon|apple-icon|robots\.txt)/;

/**
 * Two jobs.
 *
 * 1. The invitation address (NEXT_PUBLIC_INVITE_ORIGIN, when set): <host>/<link-code> shows the
 *    invitation at /w/<link-code>; its assets pass through; anything else (the home page, admin,
 *    pricing) goes to the main site.
 * 2. The admin: keeps the Supabase session cookies fresh and sends visitors with no session to the
 *    login page. This is only an optimistic check; every admin page and action re-verifies with
 *    requireAdmin().
 */
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (INVITE_HOST && request.headers.get("host") === INVITE_HOST) {
    if (ASSET_RE.test(path)) return NextResponse.next();
    const slug = SLUG_RE.exec(path)?.[1];
    if (slug && !RESERVED.has(slug)) {
      const url = request.nextUrl.clone();
      url.pathname = `/w/${slug}`;
      return NextResponse.rewrite(url);
    }
    const main = process.env.VERCEL_ENV === "production" ? "https://the-day.brightlabsmm.com" : (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");
    return NextResponse.redirect(new URL(path + request.nextUrl.search, main), 307);
  }

  if (!path.startsWith("/admin")) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  // Weddings used to live at /admin/<slug>/...; they now live at /admin/weddings/<slug>/...
  const old = /^\/admin\/([a-z0-9]+(?:-[a-z0-9]+)*)(\/.*)?$/.exec(path);
  if (old && !["login", "mfa", "security", "weddings", "gifts", "dashboard", "packages"].includes(old[1])) {
    const url = request.nextUrl.clone();
    url.pathname = `/admin/weddings/${old[1]}${old[2] ?? ""}`;
    return NextResponse.redirect(url, 308);
  }

  const { data } = await supabase.auth.getClaims();
  if (!data?.claims && path !== "/admin/login") {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return response;
}

export const config = {
  // The admin always; every other page only so the invitation address can be routed. Static files
  // and Next.js internals never go through the proxy.
  matcher: ["/admin/:path*", "/((?!_next/static|_next/image|.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|woff2?|css|js|mp3|m4a|txt|xml)$).*)"],
};
