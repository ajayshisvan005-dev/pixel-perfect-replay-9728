import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bell, Boxes, ChevronRight, CircleAlert, Clock3, Moon, QrCode, ScanLine, Sun, TrendingUp, Wrench } from "lucide-react";
import { Brand, SectionHeader, StatusBadge } from "@/components/assetx/ui";
import { useAssetx } from "@/components/assetx/AssetxProvider";
import { recentActivities } from "@/lib/assetx-data";
import clsx from "clsx";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard · ASSETX" },
      { name: "description", content: "Your institution's assets, maintenance, and issues at a glance with ASSETX." },
      { property: "og:title", content: "ASSETX Smart Asset Dashboard" },
      { property: "og:description", content: "Monitor campus assets and act on maintenance from one intelligent dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { assets, issues, notifications, resolvedTheme, toggleTheme } = useAssetx();
  const unread = notifications.filter((item) => !item.read).length;
  const openIssues = issues.filter((issue) => issue.status !== "Resolved").length;

  return (
    <div className="animate-enter">
      <header className="flex items-center justify-between py-4">
        <Brand />
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={toggleTheme} className="surface-panel flex size-10 items-center justify-center rounded-xl text-muted-foreground transition hover:text-foreground" aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}>
            {resolvedTheme === "dark" ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
          </button>
          <Link to="/notifications" className="surface-panel relative flex size-10 items-center justify-center rounded-xl text-muted-foreground transition hover:text-foreground" aria-label={`${unread} unread notifications`}>
            <Bell className="size-[18px]" />
            {unread > 0 && <span className="absolute right-2 top-2 size-2 rounded-full border-2 border-card bg-destructive" />}
          </Link>
          <Link to="/profile" className="scan-gradient ml-0.5 flex size-10 items-center justify-center rounded-xl font-display text-xs font-bold text-primary-foreground" aria-label="Open profile">AM</Link>
        </div>
      </header>

      <section className="mb-5 mt-2">
        <p className="text-xs font-medium text-muted-foreground">Wednesday, 2 December</p>
        <h1 className="mt-1 font-display text-[26px] font-semibold tracking-[-0.035em]">Good morning, Arjun.</h1>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">Your campus is running smoothly. Here's what needs attention.</p>
      </section>

      <section className="hero-panel relative overflow-hidden rounded-3xl p-5 text-primary-foreground">
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary-foreground/65">Institution asset register</p>
            <div className="mt-3 flex items-end gap-2">
              <span className="font-display text-[42px] font-semibold leading-none tracking-[-0.06em]">{248 + assets.length - 6}</span>
              <span className="pb-1 text-xs font-medium text-primary-foreground/65">total assets</span>
            </div>
          </div>
          <span className="flex size-11 items-center justify-center rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10"><Boxes className="size-5" /></span>
        </div>
        <div className="relative z-10 mt-5 flex items-center justify-between border-t border-primary-foreground/10 pt-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary-foreground/80"><TrendingUp className="size-3.5 text-accent" />12 added this semester</span>
          <Link to="/assets" className="inline-flex items-center gap-1 text-[11px] font-bold">View register<ArrowRight className="size-3.5" /></Link>
        </div>
        <QrCode className="absolute -bottom-7 -right-4 size-32 rotate-6 text-primary-foreground/5" strokeWidth={1} />
      </section>

      <Link to="/scan" className="surface-panel group my-4 flex items-center gap-4 overflow-hidden rounded-2xl border-primary/25 p-4 transition-colors hover:bg-primary-soft">
        <span className="scan-gradient float-shadow flex size-12 shrink-0 items-center justify-center rounded-2xl text-primary-foreground"><ScanLine className="size-6" /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[15px] font-semibold">Scan an asset QR</span>
          <span className="mt-1 block text-[11px] leading-4 text-muted-foreground">Details, service history & quick reporting</span>
        </span>
        <ChevronRight className="size-5 text-primary transition-transform group-hover:translate-x-1" />
      </Link>

      <section className="grid grid-cols-3 gap-2.5">
        <div className="surface-panel rounded-2xl p-3.5">
          <span className="mb-3 flex size-8 items-center justify-center rounded-lg bg-success-soft text-success"><Boxes className="size-4" /></span>
          <p className="font-display text-xl font-semibold">219</p>
          <p className="mt-1 text-[10px] font-medium leading-4 text-muted-foreground">Active assets</p>
        </div>
        <Link to="/maintenance" className="surface-panel rounded-2xl p-3.5 transition hover:bg-secondary">
          <span className="mb-3 flex size-8 items-center justify-center rounded-lg bg-primary-soft text-primary"><Wrench className="size-4" /></span>
          <p className="font-display text-xl font-semibold">12</p>
          <p className="mt-1 text-[10px] font-medium leading-4 text-muted-foreground">Maintenance</p>
        </Link>
        <Link to="/issues" className="surface-panel rounded-2xl p-3.5 transition hover:bg-secondary">
          <span className="mb-3 flex size-8 items-center justify-center rounded-lg bg-destructive-soft text-destructive"><CircleAlert className="size-4" /></span>
          <p className="font-display text-xl font-semibold">{14 + openIssues}</p>
          <p className="mt-1 text-[10px] font-medium leading-4 text-muted-foreground">Open issues</p>
        </Link>
      </section>

      <section className="mt-7">
        <SectionHeader title="Needs your attention" action="View schedule" to="/maintenance" />
        <Link to="/assets/$assetId" params={{ assetId: "AST-316" }} className="surface-panel block rounded-2xl border-l-2 border-l-warning p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-warning"><Clock3 className="size-5" /></span>
              <div>
                <h3 className="text-[13px] font-bold">Server Room cooling service</h3>
                <p className="mt-1 text-[11px] text-muted-foreground">Daikin AC · AST-316</p>
              </div>
            </div>
            <StatusBadge status="In progress" />
          </div>
          <div className="mt-3 flex items-center gap-2 border-t border-border pt-3 text-[10px] text-muted-foreground"><Wrench className="size-3.5" />CoolPoint Engineering · Due today, 16:00</div>
        </Link>
      </section>

      <section className="mt-7">
        <SectionHeader title="Recent activity" action="View assets" to="/assets" />
        <div className="surface-panel rounded-2xl px-4">
          {recentActivities.map((activity, index) => {
            const Icon = activity.type === "scan" ? ScanLine : activity.type === "maintenance" ? Wrench : activity.type === "issue" ? CircleAlert : Boxes;
            return (
              <div key={activity.id} className={clsx("flex gap-3 py-4", index > 0 && "border-t border-border")}>
                <span className={clsx("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg", activity.type === "issue" ? "bg-destructive-soft text-destructive" : "bg-primary-soft text-primary")}><Icon className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold leading-5">{activity.title}</p>
                  <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{activity.detail}</p>
                </div>
                <span className="shrink-0 pt-1 text-[9px] text-muted-foreground">{activity.time}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
