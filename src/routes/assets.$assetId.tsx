import { createFileRoute, Link } from "@tanstack/react-router";
import QRCode from "react-qr-code";
import { Box, CalendarDays, CheckCircle2, ChevronRight, CircleAlert, Copy, FileBadge, History, MapPin, PackageSearch, PencilLine, Share2, ShieldCheck, Wrench } from "lucide-react";
import { toast } from "sonner";
import { useAssetx } from "@/components/assetx/AssetxProvider";
import { AssetIcon, EmptyState, PageHeader, primaryButtonClass, StatusBadge } from "@/components/assetx/ui";
import clsx from "clsx";

export const Route = createFileRoute("/assets/$assetId")({
  loader: ({ params }) => ({ assetId: params.assetId.toUpperCase() }),
  head: ({ params }) => ({
    meta: [
      { title: `${params.assetId} Asset Details · ASSETX` },
      { name: "description", content: `Public asset identity, warranty, location, and maintenance history for ${params.assetId}.` },
      { property: "og:title", content: `${params.assetId} · ASSETX Asset Details` },
      { property: "og:description", content: "Verify asset information and maintenance history with ASSETX." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AssetDetailsPage,
});

function AssetDetailsPage() {
  const { assetId } = Route.useLoaderData();
  const { assets, isAuthenticated } = useAssetx();
  const asset = assets.find((item) => item.id === assetId.toUpperCase());

  if (!asset) {
    return <div><PageHeader title="Asset not found" back /><EmptyState icon={<PackageSearch className="size-6" />} title="This asset isn't registered" body="Check the asset ID and scan the QR code again, or browse the central asset register." action={<Link to="/assets" className={primaryButtonClass}>Open asset register</Link>} /></div>;
  }

  function copyId() {
    if (!asset) return;
    void navigator.clipboard?.writeText(asset.id);
    toast.success("Asset ID copied", { description: asset.id });
  }

  function shareAsset() {
    if (!asset) return;
    const url = window.location.href;
    if (navigator.share) void navigator.share({ title: `${asset.name} · ASSETX`, text: `Asset ${asset.id}`, url });
    else {
      void navigator.clipboard?.writeText(url);
      toast.success("Public asset link copied");
    }
  }

  return (
    <div className="animate-enter">
      <PageHeader title="Asset details" eyebrow={asset.id} back action={<button type="button" onClick={shareAsset} className="surface-panel flex size-10 items-center justify-center rounded-xl" aria-label="Share asset"><Share2 className="size-[18px]" /></button>} />
      <section className="hero-panel mt-2 rounded-3xl p-5 text-primary-foreground">
        <div className="flex items-start gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10"><Box className="size-7" /></span>
          <div className="min-w-0"><span className="text-[10px] font-bold uppercase tracking-[0.14em] text-accent">{asset.category}</span><h2 className="mt-1.5 font-display text-xl font-semibold leading-7">{asset.name}</h2><p className="mt-1 font-mono text-[10px] text-primary-foreground/60">{asset.serialNumber}</p></div>
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-primary-foreground/10 pt-4"><span className="flex items-center gap-1.5 text-[11px] text-primary-foreground/70"><MapPin className="size-3.5" />{asset.location} · {asset.building}</span><StatusBadge status={asset.status} /></div>
      </section>

      <Link to="/complaints/new" search={{ asset: asset.id }} className={clsx(primaryButtonClass, "mt-4 w-full")}><CircleAlert className="size-4" />Report an issue with this asset<ChevronRight className="ml-auto size-4" /></Link>
      {!isAuthenticated && <p className="mt-2 text-center text-[10px] text-muted-foreground">Sign-in will be required before submitting your report.</p>}

      <section className="surface-panel mt-5 flex items-center gap-4 rounded-2xl p-4">
        <div className="rounded-xl bg-qr-background p-2 text-qr-foreground"><QRCode value={`ASSETX:${asset.id}`} size={82} fgColor="currentColor" bgColor="transparent" level="M" /></div>
        <div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">Unique QR identity</p><p className="mt-1.5 font-display text-lg font-semibold">{asset.id}</p><p className="mt-1 text-[10px] leading-4 text-muted-foreground">Scan to open this asset instantly.<br />No login needed to view details.</p><button type="button" onClick={copyId} className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-primary"><Copy className="size-3" />Copy asset ID</button></div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 font-display text-base font-semibold">Asset information</h2>
        <div className="surface-panel grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border">
          {[
            ["Category", asset.category], ["Purchase date", asset.purchaseDate], ["Location", asset.location], ["Building", asset.building], ["Asset value", asset.value], ["Assigned to", asset.assignedTo],
          ].map(([label, value]) => <div key={label} className="bg-card p-3.5"><p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{label}</p><p className="mt-1.5 text-[11px] font-semibold leading-4">{value}</p></div>)}
        </div>
        <p className="mt-3 px-1 text-[11px] leading-5 text-muted-foreground">{asset.description}</p>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 font-display text-base font-semibold">Coverage & service</h2>
        <div className="surface-panel rounded-2xl p-4">
          <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-success-soft text-success"><ShieldCheck className="size-5" /></span><div className="flex-1"><p className="text-xs font-bold">Manufacturer warranty</p><p className="mt-1 text-[10px] text-muted-foreground">Valid until {asset.warrantyExpiry}</p></div><span className="text-[10px] font-bold text-success">Covered</span></div>
          {asset.licenseExpiry && <div className="mt-4 flex items-center gap-3 border-t border-border pt-4"><span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><FileBadge className="size-5" /></span><div className="flex-1"><p className="text-xs font-bold">Software license</p><p className="mt-1 text-[10px] text-muted-foreground">Expires {asset.licenseExpiry} · {asset.licenseUsed}/{asset.licenseSeats} seats</p></div></div>}
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4 text-[10px]"><div><p className="text-muted-foreground">Last service</p><p className="mt-1 font-semibold">{asset.lastService}</p></div><div><p className="text-muted-foreground">Next service</p><p className="mt-1 font-semibold">{asset.nextService}</p></div></div>
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 font-display text-base font-semibold"><History className="size-4 text-primary" />Maintenance history</h2><Link to="/maintenance" className="text-[10px] font-bold text-primary">Full schedule</Link></div>
        {asset.maintenance.length > 0 ? <div className="surface-panel rounded-2xl px-4">{asset.maintenance.map((record, index) => <div key={record.id} className={clsx("py-4", index > 0 && "border-t border-border")}><div className="flex items-start justify-between gap-3"><div className="flex gap-3"><span className={clsx("mt-0.5 flex size-8 items-center justify-center rounded-lg", record.status === "Completed" ? "bg-success-soft text-success" : "bg-primary-soft text-primary")}>{record.status === "Completed" ? <CheckCircle2 className="size-4" /> : <CalendarDays className="size-4" />}</span><div><p className="text-xs font-bold leading-5">{record.title}</p><p className="mt-1 text-[10px] text-muted-foreground">{record.date} · {record.technician}</p></div></div><StatusBadge status={record.status} /></div><p className="ml-11 mt-2 text-[10px] leading-4 text-muted-foreground">{record.note}</p></div>)}</div> : <EmptyState icon={<Wrench className="size-6" />} title="No service history yet" body="This newly registered asset has no maintenance records. Scheduled services will appear here." />}
      </section>
      <button type="button" onClick={() => toast.info("Asset editing is available to inventory administrators.")} className="mt-4 flex w-full items-center justify-center gap-2 py-3 text-xs font-semibold text-muted-foreground"><PencilLine className="size-3.5" />Suggest an information correction</button>
    </div>
  );
}
