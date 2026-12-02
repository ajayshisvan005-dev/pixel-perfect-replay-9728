import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, ChevronRight, CircleAlert, CircleDashed, Plus, SearchCheck } from "lucide-react";
import { useMemo, useState } from "react";
import clsx from "clsx";
import { useAssetx } from "@/components/assetx/AssetxProvider";
import { EmptyState, PageHeader, StatusBadge } from "@/components/assetx/ui";

export const Route = createFileRoute("/issues")({
  head: () => ({
    meta: [
      { title: "Complaint Management · ASSETX" },
      { name: "description", content: "Report, prioritize, and resolve campus asset complaints with ASSETX." },
      { property: "og:title", content: "ASSETX Complaint Management" },
      { property: "og:description", content: "Track every asset issue from report to resolution." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: IssuesPage,
});

const filters = ["All", "Reported", "In progress", "Resolved"] as const;

function IssuesPage() {
  const { issues, assets } = useAssetx();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const filtered = useMemo(() => filter === "All" ? issues : issues.filter((issue) => issue.status === filter), [issues, filter]);

  return (
    <div className="animate-enter">
      <PageHeader title="Complaints" eyebrow="Issue resolution" action={<Link to="/complaints/new" className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground" aria-label="Report a complaint"><Plus className="size-5" /></Link>} />
      <div className="mt-2 grid grid-cols-3 gap-2.5">
        {[
          { label: "New", value: issues.filter((item) => item.status === "Reported").length, icon: CircleAlert, tone: "text-destructive bg-destructive-soft" },
          { label: "In progress", value: issues.filter((item) => item.status === "In progress").length, icon: CircleDashed, tone: "text-primary bg-primary-soft" },
          { label: "Resolved", value: issues.filter((item) => item.status === "Resolved").length, icon: CheckCircle2, tone: "text-success bg-success-soft" },
        ].map((item) => <div key={item.label} className="surface-panel rounded-2xl p-3"><span className={clsx("mb-2 flex size-8 items-center justify-center rounded-lg", item.tone)}><item.icon className="size-4" /></span><p className="font-display text-xl font-semibold">{item.value}</p><p className="mt-0.5 text-[10px] text-muted-foreground">{item.label}</p></div>)}
      </div>
      <div className="-mx-5 mb-4 mt-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {filters.map((item) => <button key={item} type="button" onClick={() => setFilter(item)} className={clsx("shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-semibold", filter === item ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground")}>{item}</button>)}
      </div>
      <div className="space-y-3">
        {filtered.map((issue) => {
          const asset = assets.find((item) => item.id === issue.assetId);
          return (
            <Link to="/assets/$assetId" params={{ assetId: issue.assetId }} key={issue.id} className="surface-panel block rounded-2xl p-4 transition hover:bg-secondary">
              <div className="flex items-start justify-between gap-3"><span className="text-[9px] font-bold tracking-[0.1em] text-muted-foreground">{issue.id} · {issue.reportedAt}</span><StatusBadge status={issue.priority} /></div>
              <h2 className="mt-2 text-[13px] font-bold leading-5">{issue.title}</h2>
              <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-muted-foreground">{issue.description}</p>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                <span className="text-[10px] font-medium text-muted-foreground">{issue.assetId} · {asset?.name ?? "Unknown asset"}</span>
                <span className="flex items-center gap-1"><StatusBadge status={issue.status} /><ChevronRight className="size-3.5 text-muted-foreground" /></span>
              </div>
            </Link>
          );
        })}
      </div>
      {filtered.length === 0 && <EmptyState icon={<SearchCheck className="size-6" />} title={`No ${filter.toLowerCase()} complaints`} body="Everything is clear here. New reports will appear with their priority and resolution status." />}
    </div>
  );
}
