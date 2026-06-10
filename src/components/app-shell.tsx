import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, CalendarRange, Search, Bell, UserCircle, Wallet, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { useAuth, signOut } from "@/lib/auth-hooks";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/season", label: "Ma saison", icon: CalendarRange },
  { to: "/races", label: "Courses", icon: Search },
  { to: "/alerts", label: "Alertes", icon: Bell },
  { to: "/profile", label: "Profil", icon: UserCircle },
] as const;

const mobileNav = nav.slice(0, 5);

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate({ to: "/auth/login", replace: true });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar px-4 py-6 md:flex">
        <Link to="/dashboard" className="mb-8 flex items-center gap-2 px-2">
          <span className="inline-block h-2 w-2 rounded-full bg-primary glow-primary" />
          <span className="font-display text-xl font-bold tracking-tight">RacePlan</span>
        </Link>

        <nav className="flex flex-col gap-1">
          {nav.map((item) => {
            const active = pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={
                  "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors " +
                  (active ? "bg-primary/15 text-primary" : "text-text-secondary hover:bg-elevated hover:text-foreground")
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
          <Link
            to="/wallet"
            className={
              "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors " +
              (pathname.startsWith("/wallet") ? "bg-primary/15 text-primary" : "text-text-secondary hover:bg-elevated hover:text-foreground")
            }
          >
            <Wallet className="h-4 w-4 shrink-0" />
            Mon wallet
          </Link>
        </nav>

        <div className="mt-auto rounded-[10px] border border-sidebar-border bg-elevated/40 p-3">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/20 text-sm font-bold text-primary">
              {user?.email?.[0]?.toUpperCase() ?? "?"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium">{user?.email ?? ""}</div>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-[10px] border border-input bg-transparent px-3 py-1.5 text-xs font-medium text-text-secondary transition hover:bg-elevated hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="min-h-screen pb-20 md:pb-0 md:pl-60">
        {/* Mobile header */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-background/85 px-4 py-3 backdrop-blur md:hidden">
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-primary glow-primary" />
            <span className="font-display text-lg font-bold tracking-tight">RacePlan</span>
          </Link>
          <button
            onClick={handleSignOut}
            className="rounded-[10px] p-1.5 text-text-secondary hover:bg-elevated"
            aria-label="Déconnexion"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </header>

        <div className="mx-auto w-full max-w-6xl px-4 py-5 md:px-6 md:py-8">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur md:hidden">
        <div className="grid grid-cols-5">
          {mobileNav.map((item) => {
            const active = pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={"flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors " + (active ? "text-primary" : "text-text-secondary")}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
