"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import type { MusicianDTO } from "@/lib/dto";
import { Avatar, Logo } from "@/components/ui";

const NAV = [
  { href: "/discover", label: "Discover", icon: "🔎" },
  { href: "/invites", label: "Invites", icon: "✉️" },
  { href: "/settings", label: "Profile", icon: "🎛️" },
];

export default function AppShell({
  user,
  pending,
  children,
}: {
  user: MusicianDTO | null;
  pending: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const isAuthPage = pathname.startsWith("/login");

  return (
    <div className="relative flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-line-soft/80 bg-ink/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="mr-1 shrink-0">
            <Logo />
          </Link>

          <nav className="ml-2 hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative rounded-lg px-3 py-1.5 text-sm transition ${
                    active
                      ? "bg-white/8 text-white"
                      : "text-muted hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                  {item.href === "/invites" && pending > 0 && (
                    <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-hot px-1 text-[10px] font-bold text-ink">
                      {pending}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {(isLanding || isAuthPage) && (
              <Link
                href="/discover"
                className="btn-ghost hidden rounded-xl px-3.5 py-2 text-sm text-white sm:block"
              >
                Browse talent
              </Link>
            )}
            {user ? (
              <>
                <Link
                  href="/settings"
                  className="hidden items-center gap-2 rounded-xl border border-line bg-surface-2/60 py-1 pr-3 pl-1 sm:flex"
                  title={`Signed in as ${user.name}`}
                >
                  <Avatar name={user.name} photo={user.photo} size={30} />
                  <span className="max-w-24 truncate text-xs font-medium text-white/90">
                    {user.name.split(" ")[0]}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/auth/logout", { method: "POST" });
                    window.location.href = "/login";
                  }}
                  className="btn-ghost hidden rounded-xl px-3.5 py-2 text-sm text-white sm:block"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                {!isAuthPage && (
                  <Link
                    href="/login"
                    className="btn-ghost hidden rounded-xl px-3.5 py-2 text-sm text-white sm:block"
                  >
                    Log in
                  </Link>
                )}
                <Link
                  href="/login"
                  className="btn-primary rounded-xl px-3.5 py-2 text-sm"
                >
                  {isLanding ? "Join free" : "Sign up"}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 pb-24 md:pb-10">{children}</main>

      <footer className="hidden border-t border-line-soft px-6 py-8 text-center text-xs text-faint md:block">
        Cueva — a creative collaboration network for independent musicians in
        India. Prototype build.
      </footer>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line-soft bg-ink/95 backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4">
          <TabLink href="/" label="Home" icon="🏠" active={pathname === "/"} />
          {NAV.map((item) => (
            <TabLink
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              active={pathname.startsWith(item.href)}
              badge={item.href === "/invites" ? pending : 0}
            />
          ))}
        </div>
      </nav>
    </div>
  );
}

function TabLink({
  href,
  label,
  icon,
  active,
  badge = 0,
}: {
  href: string;
  label: string;
  icon: string;
  active: boolean;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      className={`relative flex flex-col items-center gap-1 py-2.5 text-[11px] transition ${
        active ? "text-white" : "text-faint"
      }`}
    >
      <span className="text-base leading-none">{icon}</span>
      {label}
      {badge > 0 && (
        <span className="absolute top-1.5 right-1/2 mr-2 h-4 min-w-4 rounded-full bg-hot px-1 text-center text-[10px] font-bold text-ink">
          {badge}
        </span>
      )}
      {active && (
        <span className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-accent" />
      )}
    </Link>
  );
}
