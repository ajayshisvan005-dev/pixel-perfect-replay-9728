import { Link, useRouterState } from "@tanstack/react-router";
import { Boxes, CircleAlert, Home, ScanLine, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import clsx from "clsx";
import { useAssetx } from "./AssetxProvider";

const navItems = [
  { label: "Home", to: "/", icon: Home },
  { label: "Assets", to: "/assets", icon: Boxes },
  { label: "Scan", to: "/scan", icon: ScanLine },
  { label: "Issues", to: "/issues", icon: CircleAlert },
  { label: "Profile", to: "/profile", icon: UserRound },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { issues } = useAssetx();
  const showNavigation = !["/login", "/complaints/new"].includes(pathname);

  return (
    <div className="min-h-screen bg-background sm:px-4">
      <div className="app-shadow relative mx-auto min-h-screen w-full max-w-md overflow-hidden bg-background">
        <main className={clsx("px-5", showNavigation ? "pb-28" : "pb-8")}>{children}</main>
        {showNavigation && (
          <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-border bg-nav px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl" aria-label="Primary navigation">
            <div className="grid grid-cols-5 items-end">
              {navItems.map((item) => {
                const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                const Icon = item.icon;
                if (item.to === "/scan") {
                  return (
                    <div key={item.to} className="relative flex justify-center">
                      <Link to={item.to} className="scan-gradient float-shadow -mt-7 flex size-14 items-center justify-center rounded-2xl border-4 border-background text-primary-foreground transition-transform active:scale-95" aria-label="Scan asset QR code">
                        <Icon className="size-6" strokeWidth={2.2} />
                      </Link>
                      <span className={clsx("absolute -bottom-0.5 text-[9px] font-bold", active ? "text-primary" : "text-muted-foreground")}>Scan</span>
                    </div>
                  );
                }
                return (
                  <Link key={item.to} to={item.to} className={clsx("relative flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[9px] font-semibold transition-colors", active ? "text-primary" : "text-muted-foreground")}>
                    <span className="relative">
                      <Icon className="size-[21px]" strokeWidth={active ? 2.4 : 1.9} />
                      {item.to === "/issues" && issues.some((issue) => issue.status === "Reported") && <span className="absolute -right-1.5 -top-1 size-1.5 rounded-full bg-destructive" />}
                    </span>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
