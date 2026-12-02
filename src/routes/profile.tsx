import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Bell, ChevronRight, CircleAlert, FileBadge, LogOut, Mail, MapPin, Settings, ShieldCheck, UserRound, Wrench } from "lucide-react";
import { toast } from "sonner";
import { useAssetx } from "@/components/assetx/AssetxProvider";
import { PageHeader, primaryButtonClass } from "@/components/assetx/ui";
import clsx from "clsx";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your Profile · ASSETX" },
      { name: "description", content: "Manage your ASSETX campus role, activity, and asset management shortcuts." },
      { property: "og:title", content: "ASSETX User Profile" },
      { property: "og:description", content: "Your role, reporting activity, and campus asset tools." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { isAuthenticated, logout, issues } = useAssetx();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <div className="animate-enter"><PageHeader title="Profile" /><div className="surface-panel mt-10 flex flex-col items-center rounded-3xl p-7 text-center"><span className="flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-primary"><UserRound className="size-7" /></span><h2 className="mt-5 font-display text-xl font-semibold">Sign in to ASSETX</h2><p className="mt-2 text-xs leading-5 text-muted-foreground">Access your campus role, complaint history, and management tools.</p><Link to="/login" className={clsx(primaryButtonClass, "mt-6 w-full")}>Continue to sign in</Link></div></div>;
  }

  const links = [
    { to: "/maintenance", label: "Maintenance management", detail: "Schedules, service tasks & history", icon: Wrench },
    { to: "/warranty", label: "Warranty & licenses", detail: "Renewals, coverage & allocations", icon: FileBadge },
    { to: "/notifications", label: "Notifications", detail: "Alerts and institution updates", icon: Bell },
    { to: "/settings", label: "Settings", detail: "Appearance, alerts & preferences", icon: Settings },
  ] as const;

  return (
    <div className="animate-enter">
      <PageHeader title="My profile" eyebrow="Faculty access" action={<Link to="/settings" className="surface-panel flex size-10 items-center justify-center rounded-xl" aria-label="Open settings"><Settings className="size-5" /></Link>} />
      <section className="hero-panel mt-2 rounded-3xl p-5 text-primary-foreground">
        <div className="flex items-center gap-4">
          <span className="scan-gradient float-shadow flex size-16 items-center justify-center rounded-2xl border border-primary-foreground/20 font-display text-xl font-bold">AM</span>
          <div><h2 className="font-display text-xl font-semibold">Arjun Menon</h2><p className="mt-1 text-xs text-primary-foreground/70">Asset Coordinator</p><span className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary-foreground/10 px-2.5 py-1 text-[9px] font-bold"><ShieldCheck className="size-3 text-accent" />Verified faculty</span></div>
        </div>
        <div className="mt-5 space-y-2 border-t border-primary-foreground/10 pt-4 text-[11px] text-primary-foreground/70">
          <p className="flex items-center gap-2"><Mail className="size-3.5" />arjun.menon@northbridge.edu</p>
          <p className="flex items-center gap-2"><MapPin className="size-3.5" />Northbridge Institute of Technology</p>
        </div>
      </section>
      <section className="mt-4 grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-card py-4 text-center">
        <div><p className="font-display text-xl font-semibold">{issues.length + 9}</p><p className="mt-1 text-[9px] text-muted-foreground">Reports made</p></div>
        <div><p className="font-display text-xl font-semibold">86</p><p className="mt-1 text-[9px] text-muted-foreground">QR scans</p></div>
        <div><p className="font-display text-xl font-semibold">4.8<span className="text-xs text-muted-foreground">/5</span></p><p className="mt-1 text-[9px] text-muted-foreground">Service rating</p></div>
      </section>
      <section className="mt-6">
        <h2 className="mb-3 font-display text-base font-semibold">Workspace</h2>
        <div className="surface-panel rounded-2xl px-4">
          {links.map((item, index) => <Link key={item.to} to={item.to} className={clsx("flex items-center gap-3 py-4", index > 0 && "border-t border-border")}><span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><item.icon className="size-[18px]" /></span><span className="min-w-0 flex-1"><span className="block text-xs font-bold">{item.label}</span><span className="mt-1 block text-[10px] text-muted-foreground">{item.detail}</span></span><ChevronRight className="size-4 text-muted-foreground" /></Link>)}
        </div>
      </section>
      <button type="button" onClick={() => { logout(); toast.success("Signed out of the prototype"); void navigate({ to: "/login" }); }} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/20 bg-destructive-soft py-3 text-xs font-bold text-destructive"><LogOut className="size-4" />Sign out</button>
      <p className="mt-5 flex items-center justify-center gap-1.5 text-[9px] text-muted-foreground"><CircleAlert className="size-3" />Prototype account · No real credentials required</p>
    </div>
  );
}
