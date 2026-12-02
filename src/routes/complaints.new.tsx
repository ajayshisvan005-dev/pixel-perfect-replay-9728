import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { CircleAlert, LockKeyhole, Send, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import clsx from "clsx";
import { useAssetx } from "@/components/assetx/AssetxProvider";
import { inputClass, PageHeader, primaryButtonClass } from "@/components/assetx/ui";
import { canSubmitComplaint } from "@/lib/asset-rules";
import type { Priority } from "@/lib/assetx-data";

export const Route = createFileRoute("/complaints/new")({
  validateSearch: zodValidator(z.object({ asset: z.string().optional() })),
  head: () => ({
    meta: [
      { title: "Report an Asset Issue · ASSETX" },
      { name: "description", content: "Submit a secure campus asset complaint and route it for resolution." },
      { property: "og:title", content: "Report an Issue · ASSETX" },
      { property: "og:description", content: "Create a detailed asset complaint for the campus support team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NewComplaintPage,
});

function NewComplaintPage() {
  const search = Route.useSearch();
  const { assets, isAuthenticated, addComplaint } = useAssetx();
  const [assetId, setAssetId] = useState(search.asset ?? assets[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <div className="animate-enter"><PageHeader title="Report an issue" back /><div className="surface-panel mt-8 flex flex-col items-center rounded-3xl p-7 text-center"><span className="flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-primary"><LockKeyhole className="size-7" /></span><h2 className="mt-5 font-display text-xl font-semibold">One quick sign-in</h2><p className="mt-2 text-xs leading-5 text-muted-foreground">Asset details are open to everyone. Signing in helps the support team verify and resolve your complaint.</p><Link to="/login" search={{ asset: assetId }} className={clsx(primaryButtonClass, "mt-6 w-full")}><ShieldCheck className="size-4" />Sign in to continue</Link></div></div>;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!canSubmitComplaint(isAuthenticated, description)) return;
    const issue = addComplaint({ assetId, title: String(data.get("title")), category: String(data.get("category")), priority, description });
    toast.success("Complaint submitted", { description: `${issue.id} has been sent to the asset support team.` });
    void navigate({ to: "/issues" });
  }

  return (
    <div className="animate-enter">
      <PageHeader title="Report an issue" eyebrow="Authenticated complaint" back />
      <div className="mb-5 flex gap-3 rounded-2xl bg-primary-soft p-3.5"><CircleAlert className="mt-0.5 size-4 shrink-0 text-primary" /><p className="text-[11px] leading-5 text-muted-foreground">Describe what happened. Your report is routed to the right campus support team automatically.</p></div>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-xs font-bold">Affected asset<select value={assetId} onChange={(event) => setAssetId(event.target.value)} className={clsx(inputClass, "mt-2")} required>{assets.map((asset) => <option key={asset.id} value={asset.id}>{asset.id} · {asset.name}</option>)}</select></label>
        <label className="block text-xs font-bold">Issue title<input name="title" required className={clsx(inputClass, "mt-2")} placeholder="e.g. Projector has no display output" /></label>
        <label className="block text-xs font-bold">Issue category<select name="category" className={clsx(inputClass, "mt-2")}><option>Hardware</option><option>Performance</option><option>Electrical</option><option>Software</option><option>Accessory</option><option>Other</option></select></label>
        <fieldset><legend className="text-xs font-bold">Priority</legend><div className="mt-2 grid grid-cols-4 gap-2">{(["Low", "Medium", "High", "Critical"] as Priority[]).map((item) => <button key={item} type="button" onClick={() => setPriority(item)} className={clsx("rounded-xl border px-1 py-2.5 text-[10px] font-bold transition", priority === item ? item === "Critical" || item === "High" ? "border-destructive bg-destructive-soft text-destructive" : "border-primary bg-primary-soft text-primary" : "border-border bg-card text-muted-foreground")}>{item}</button>)}</div></fieldset>
        <label className="block text-xs font-bold">What happened?<textarea value={description} onChange={(event) => setDescription(event.target.value)} required minLength={10} rows={5} className={clsx(inputClass, "mt-2 resize-none leading-6")} placeholder="Include when the issue started, any error messages, and how it affects your work..." /></label>
        <div className="flex justify-between text-[10px] text-muted-foreground"><span>Minimum 10 characters</span><span>{description.trim().length} entered</span></div>
        <button type="submit" disabled={!canSubmitComplaint(isAuthenticated, description)} className={clsx(primaryButtonClass, "w-full")}><Send className="size-4" />Submit complaint</button>
        <p className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground"><ShieldCheck className="size-3.5 text-success" />Signed in as Arjun Menon · Asset Coordinator</p>
      </form>
    </div>
  );
}
