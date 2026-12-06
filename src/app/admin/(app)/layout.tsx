import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { ExternalLink, LogOut, Palette } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { signOut } from "@/lib/admin/actions/auth";
import { AdminNav } from "@/components/admin/admin-nav";

const script = { fontFamily: 'var(--font-script), "Great Vibes", cursive' };

/**
 * Every signed-in admin page: a dark sidebar (sections, site links, account) beside the page on
 * desktop, a slim top bar with the same sections on phones. It stays mounted while pages change.
 */
export default function AdminAppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="lg:flex">
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col bg-[#2f2925] text-[#cbbfb2] lg:flex">
        <Link href="/admin" className="flex items-center gap-2.5 px-5 py-6">
          <span style={script} className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#e3cf9f] to-[#b8913f] text-lg leading-none text-[#2f2925]">
            T
          </span>
          <span className="leading-tight">
            <span style={script} className="block text-[1.4rem] leading-none text-white">
              The Day
            </span>
            <span className="text-[0.62rem] font-medium tracking-[0.2em] text-[#a89c90] uppercase">Admin</span>
          </span>
        </Link>

        <div className="flex-1 overflow-y-auto px-3">
          <Suspense fallback={null}>
            <AdminNav variant="column" />
          </Suspense>

          <p className="mt-6 px-3 pb-1 text-[0.62rem] font-semibold tracking-[0.15em] text-[#8a7f75] uppercase">Site</p>
          <SiteLink href="/showcase" icon={Palette}>
            Showcase
          </SiteLink>
          <SiteLink href="/" icon={ExternalLink}>
            Live site
          </SiteLink>
        </div>

        <div className="border-t border-white/10 px-3 py-3">
          <Suspense fallback={<div className="h-[4.5rem]" />}>
            <Account variant="column" />
          </Suspense>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-[#e7dccb] bg-[#fbf8f3]/90 backdrop-blur lg:hidden">
          <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
            <Link href="/admin" className="flex items-baseline gap-2">
              <span style={script} className="text-[1.6rem] leading-none text-[#2f2925]">
                The Day
              </span>
              <span className="text-[0.65rem] font-medium tracking-[0.2em] text-[#8a7f75] uppercase">Admin</span>
            </Link>
            <Suspense fallback={null}>
              <Account variant="row" />
            </Suspense>
          </div>
          <div className="px-3 pb-2 sm:px-5">
            <Suspense fallback={<div className="h-8" />}>
              <AdminNav variant="row" />
            </Suspense>
          </div>
        </header>
        <main className="px-4 pt-6 pb-16 sm:px-6 sm:pt-8 lg:px-10 lg:pt-10">{children}</main>
      </div>
    </div>
  );
}

function SiteLink({ href, icon: Icon, children }: { href: string; icon: typeof Palette; children: ReactNode }) {
  return (
    <Link href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#cbbfb2] transition hover:bg-white/5 hover:text-white">
      <Icon className="size-4 shrink-0" aria-hidden />
      {children}
    </Link>
  );
}

async function Account({ variant }: { variant: "column" | "row" }) {
  const { user } = await requireAdmin();
  if (variant === "row") {
    return (
      <form action={signOut} className="flex min-w-0 items-center gap-3">
        <span className="hidden truncate text-sm text-[#7a6f66] sm:inline">{user.email}</span>
        <button className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-[#5c524b] hover:bg-[#f3ebdf] hover:text-[#2f2925]">
          <LogOut className="size-4" aria-hidden />
          Sign out
        </button>
      </form>
    );
  }
  return (
    <form action={signOut}>
      <p className="truncate px-3 py-1.5 text-xs text-[#a89c90]" title={user.email ?? ""}>
        {user.email}
      </p>
      <button className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#cbbfb2] transition hover:bg-white/5 hover:text-white">
        <LogOut className="size-4" aria-hidden />
        Sign out
      </button>
    </form>
  );
}
