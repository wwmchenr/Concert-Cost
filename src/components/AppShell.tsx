"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ThemeSelector } from "@/components/ThemeSelector";
import {
  EqualizerBars,
  IconChart,
  IconList,
  IconTicket,
} from "@/components/concert-ui";

const NAV = [
  { href: "/app", label: "Dashboard", exact: true, icon: IconChart },
  { href: "/app/add", label: "Add Concert", exact: false, icon: IconTicket },
  { href: "/app/concerts", label: "My Concerts", exact: false, icon: IconList },
];

export function AppShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <div className="min-h-screen concert-page-bg">
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
        aria-hidden
      >
        <div className="absolute -top-32 right-0 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-secondary/10 blur-3xl" />
      </div>
      <header className="bg-gradient-to-br from-primary/20 via-base-100 to-secondary/20 border-b border-base-300 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight flex items-center gap-3 flex-wrap">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/25">
                  <IconTicket className="h-6 w-6" />
                </span>
                Concert Cost Tracker
                <EqualizerBars />
              </h1>
              <p className="text-base-content/70 mt-2 max-w-xl">
                Track what you spend on live music, rate the fun, and see which
                shows were worth every dollar.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:items-end lg:items-center">
              <ThemeSelector />
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge badge-outline badge-lg truncate max-w-[220px]">
                  {userEmail}
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </div>
            </div>
          </div>

          <nav
            className="tabs tabs-boxed bg-base-100/80 mt-6 flex-wrap h-auto p-1 gap-1"
            aria-label="Main navigation"
          >
            {NAV.map(({ href, label, exact, icon: NavIcon }) => (
              <Link
                key={href}
                href={href}
                className={`tab flex-1 sm:flex-none gap-1.5 ${
                  isActive(href, exact) ? "tab-active font-semibold" : ""
                }`}
              >
                <NavIcon className="h-4 w-4 opacity-80" />
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 sm:py-8">{children}</main>
    </div>
  );
}
