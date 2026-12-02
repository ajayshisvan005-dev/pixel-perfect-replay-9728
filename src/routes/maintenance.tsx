import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, CalendarClock, CheckCircle2, ChevronRight, ClipboardCheck, Plus, Wrench } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import clsx from "clsx";
import { useAssetx } from "@/components/assetx/AssetxProvider";
import { inputClass, PageHeader, primaryButtonClass, StatusBadge } from "@/components/assetx/ui";
import type { MaintenanceRecord } from "@/lib/assetx-data";

export const Route = createFileRoute("/maintenance")({
  head: () => ({
    meta: [
      { title: "Maintenance Management · ASSETX" },
      { name: "description", content: "Schedule preventive service and track campus asset maintenance in ASSETX." },
      { property: "og:title", content: "ASSETX Maintenance Management" },
      { property: "og:description", content: "Keep every campus asset reliable with planned service and clear history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MaintenancePage,
});

function MaintenancePage() {
  const { assets } = useAssetx();
  const initialRecords = useMemo(() => assets.flatMap((asset) => asset.maintenance.map((record) => ({ ...record, assetId: asset.id, assetName: asset.name }))), [assets]);
  const [records, setRecords] = useState(initialRecords);
  const [tab, setTab] = useState<"Upcoming" | "History">("Upcoming");
  const [showSchedule, setShowSchedule] = useState(false);
  const shown = records.filter((record) => tab === "Upcoming" ? record.status !== "Completed" : record.status === "Completed");

  function schedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const asset = assets.find((item) => item.id === String(data.get("assetId")));
    if (!asset) return;
    const record: MaintenanceRecord & { assetId: string; assetName: string } = { id: `M-${Date.now()}`, assetId: asset.id, assetName: asset.name, title: String(data.get("title")), date: String(data.get("date")), technician: String(data.get("technician")), status: "Scheduled", note: "Service scheduled through the ASSETX maintenance planner." };
    setRecords((current) => [record, ...current]);
    setTab("Upcoming");
    setShowSchedule(false);
    toast.success("Maintenance scheduled", { description: `${asset.id} · ${record.title}` });
  }

  return (
    <div className="animate-enter">
      <PageHeader title="Maintenance" eyebrow="Service operations" back action={<button type="button" onClick={() => setShowSchedule(true)} className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground" aria-label="Schedule maintenance"><Plus className="size-5" /></button>} />
      <section className="hero-panel mt-2 rounded-3xl p-5 text-primary-foreground">
        <div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary-foreground/60">Service health</p><h2 className="mt-2 font-display text-2xl font-semibold">92% on schedule</h2><p className="mt-1 text-[11px] text-primary-foreground/60">Across all campus service plans</p></div><span className="flex size-12 items-center justify-center rounded-2xl bg-primary-foreground/10 text-accent"><ClipboardCheck className="size-6" /></span></div>
        <div className="mt-5 grid grid-cols-3 border-t border-primary-foreground/10 pt-4 text-center"><div><p className="font-display text-xl font-semibold">3</p><p className="mt-1 text-[9px] text-primary-foreground/60">Due this week</p></div><div><p className="font-display text-xl font-semibold">2</p><p className="mt-1 text-[9px] text-primary-foreground/60">In service</p></div><div><p className="font-display text-xl font-semibold">28</p><p className="mt-1 text-[9px] text-primary-foreground/60">Completed</p></div></div>
      </section>
      <div className="mt-5 grid grid-cols-2 rounded-xl bg-secondary p-1">{(["Upcoming", "History"] as const).map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={clsx("rounded-lg py-2.5 text-xs font-bold transition", tab === item ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}>{item}</button>)}</div>
      <div className="mt-4 space-y-3">
        {shown.map((record) => <Link to="/assets/$assetId" params={{ assetId: record.assetId }} key={record.id} className="surface-panel block rounded-2xl p-4"><div className="flex items-start gap-3"><span className={clsx("flex size-10 shrink-0 items-center justify-center rounded-xl", record.status === "Completed" ? "bg-success-soft text-success" : record.status === "In progress" ? "bg-warning-soft text-warning" : "bg-primary-soft text-primary")}>{record.status === "Completed" ? <CheckCircle2 className="size-5" /> : record.status === "In progress" ? <Wrench className="size-5" /> : <CalendarClock className="size-5" />}</span><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><h2 className="text-xs font-bold leading-5">{record.title}</h2><StatusBadge status={record.status} /></div><p className="mt-1 text-[10px] text-muted-foreground">{record.assetId} · {record.assetName}</p><div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-[10px]"><span className="flex items-center gap-1.5 text-muted-foreground"><CalendarCheck className="size-3.5" />{record.date}</span><span className="flex items-center gap-1 font-semibold">{record.technician}<ChevronRight className="size-3" /></span></div></div></div></Link>)}
      </div>
      {showSchedule && <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/70 backdrop-blur-sm sm:items-center"><form onSubmit={schedule} className="w-full max-w-md rounded-t-3xl border border-border bg-card p-5 sm:rounded-3xl" role="dialog" aria-modal="true" aria-label="Schedule maintenance"><h2 className="font-display text-xl font-semibold">Schedule service</h2><p className="mt-1 text-xs text-muted-foreground">Add a preventive maintenance task.</p><div className="mt-5 space-y-4"><label className="block text-xs font-bold">Asset<select name="assetId" className={clsx(inputClass, "mt-2")}>{assets.map((asset) => <option key={asset.id} value={asset.id}>{asset.id} · {asset.name}</option>)}</select></label><label className="block text-xs font-bold">Service task<input name="title" required className={clsx(inputClass, "mt-2")} placeholder="Quarterly preventive service" /></label><label className="block text-xs font-bold">Service date<input name="date" required className={clsx(inputClass, "mt-2")} placeholder="12 Dec 2026" /></label><label className="block text-xs font-bold">Technician / provider<input name="technician" required className={clsx(inputClass, "mt-2")} placeholder="Campus Technical Services" /></label></div><div className="mt-6 grid grid-cols-2 gap-3"><button type="button" onClick={() => setShowSchedule(false)} className="rounded-xl border border-border py-3 text-xs font-bold">Cancel</button><button type="submit" className={primaryButtonClass}>Schedule</button></div></form></div>}
    </div>
  );
}
