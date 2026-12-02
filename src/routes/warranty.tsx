import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, ChevronRight, FileBadge, KeyRound, ShieldCheck } from "lucide-react";
import { useAssetx } from "@/components/assetx/AssetxProvider";
import { PageHeader, ProgressBar } from "@/components/assetx/ui";
import { formatWarrantyDays } from "@/lib/assetx-data";
import clsx from "clsx";

export const Route = createFileRoute("/warranty")({
  head: () => ({
    meta: [
      { title: "Warranty & Licenses · ASSETX" },
      { name: "description", content: "Track asset warranty coverage, software licenses, renewals, and seat allocation." },
      { property: "og:title", content: "ASSETX Warranty & License Tracking" },
      { property: "og:description", content: "Stay ahead of coverage expiries and software renewals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WarrantyPage,
});

function WarrantyPage() {
  const { assets } = useAssetx();
  const sorted = [...assets].sort((a, b) => formatWarrantyDays(a.warrantyExpiry) - formatWarrantyDays(b.warrantyExpiry));
  const software = assets.filter((asset) => asset.licenseExpiry);

  return (
    <div className="animate-enter">
      <PageHeader title="Warranty & licenses" eyebrow="Coverage intelligence" back />
      <section className="hero-panel mt-2 rounded-3xl p-5 text-primary-foreground">
        <div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary-foreground/60">Protected inventory</p><h2 className="mt-2 font-display text-3xl font-semibold">92<span className="text-xl text-primary-foreground/60">%</span></h2><p className="mt-1 text-[11px] text-primary-foreground/60">228 of 248 assets under coverage</p></div><span className="flex size-12 items-center justify-center rounded-2xl bg-primary-foreground/10 text-accent"><ShieldCheck className="size-6" /></span></div>
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-primary-foreground/10"><div className="h-full w-[92%] rounded-full bg-accent" /></div>
      </section>
      <section className="mt-6"><div className="mb-3 flex items-center justify-between"><h2 className="font-display text-base font-semibold">Expiring first</h2><span className="text-[10px] text-muted-foreground">As of 2 Dec 2026</span></div><div className="space-y-2.5">{sorted.map((asset) => {
        const days = formatWarrantyDays(asset.warrantyExpiry);
        return <Link to="/assets/$assetId" params={{ assetId: asset.id }} key={asset.id} className="surface-panel block rounded-2xl p-4"><div className="flex items-center gap-3"><span className={clsx("flex size-10 shrink-0 items-center justify-center rounded-xl", days < 120 ? "bg-warning-soft text-warning" : "bg-success-soft text-success")}><ShieldCheck className="size-5" /></span><div className="min-w-0 flex-1"><h3 className="truncate text-xs font-bold">{asset.name}</h3><p className="mt-1 text-[10px] text-muted-foreground">{asset.id} · {asset.warrantyExpiry}</p></div><div className="text-right"><p className={clsx("font-display text-sm font-semibold", days < 120 ? "text-warning" : "text-foreground")}>{days}</p><p className="text-[9px] text-muted-foreground">days left</p></div></div><div className="mt-3"><ProgressBar value={Math.max(4, 100 - (days / 730) * 100)} tone={days < 120 ? "warning" : "success"} /></div></Link>;
      })}</div></section>
      <section className="mt-7"><h2 className="mb-3 font-display text-base font-semibold">Software licenses</h2>{software.map((asset) => <Link to="/assets/$assetId" params={{ assetId: asset.id }} key={asset.id} className="surface-panel block rounded-2xl p-4"><div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary"><KeyRound className="size-5" /></span><div className="flex-1"><h3 className="text-xs font-bold">{asset.name}</h3><p className="mt-1 text-[10px] text-muted-foreground">{asset.id} · Institution-wide</p></div><ChevronRight className="size-4 text-muted-foreground" /></div><div className="mt-4 flex items-center justify-between text-[10px]"><span className="flex items-center gap-1.5 text-muted-foreground"><FileBadge className="size-3.5" />{asset.licenseUsed} of {asset.licenseSeats} seats allocated</span><span className="font-bold text-primary">{Math.round(((asset.licenseUsed ?? 0) / (asset.licenseSeats ?? 1)) * 100)}%</span></div><div className="mt-2"><ProgressBar value={((asset.licenseUsed ?? 0) / (asset.licenseSeats ?? 1)) * 100} /></div><p className="mt-3 flex items-center gap-1.5 border-t border-border pt-3 text-[10px] text-warning"><CalendarDays className="size-3.5" />Renewal due {asset.licenseExpiry}</p></Link>)}</section>
    </div>
  );
}
