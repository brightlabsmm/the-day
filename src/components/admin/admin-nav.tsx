"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LayoutGrid, Package, ShieldCheck } from "lucide-react";

const ITEMS = [
  { href: "/admin", label: "Invitations", icon: LayoutGrid },
  { href: "/admin/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/packages", label: "Packages", icon: Package },
  { href: "/admin/security", label: "Security", icon: ShieldCheck },
] as const;

/** Invitations covers the list and every wedding and gift page opened from it. */
function isActive(href: string, path: string) {
  if (href === "/admin") return path === "/admin" || path.startsWith("/admin/weddings") || path.startsWith("/admin/gifts");
  return path === href || path.startsWith(`${href}/`);
}

/**
 * The admin's main sections. `column` is the desktop sidebar; `row` is the scrolling strip in the
 * phone top bar. A client component only to read the path for the highlight.
 */
export function AdminNav({ variant }: { variant: "column" | "row" }) {
  const path = usePathname();
  const column = variant === "column";
  return (
    <nav aria-label="Admin sections" className={column ? "space-y-0.5" : "admin-scroll flex gap-1 overflow-x-auto"}>
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isActive(href, path);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={
              column
                ? `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition ${
                    active ? "bg-white/10 font-medium text-white" : "text-[#cbbfb2] hover:bg-white/5 hover:text-white"
                  }`
                : `inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition ${
                    active ? "bg-[#2f2925] text-[#fbf6ee]" : "text-[#5c524b] hover:bg-[#f3ebdf] hover:text-[#2f2925]"
                  }`
            }
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
