import { Link, useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Box, ChevronRight, Cpu, ScanLine } from "lucide-react";
import type { ReactNode } from "react";
import clsx from "clsx";
import type { Asset, IssueStatus, Priority } from "@/lib/assetx-data";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5" aria-label="ASSETX home">
      <span className="scan-gradient flex size-9 items-center justify-center rounded-xl text-primary-foreground shadow-lg">
        <ScanLine className="size-5" strokeWidth={2.2} />
      </span>
      <span className="leading-none">
        <span className="font-display text-[19px] font-bold tracking-[0.08em]">ASSET<span className="text-primary">X</span></span>
        {!compact && <span className="mt-1 block text-[8px] font-bold tracking-[0.19em] text-muted-foreground">SMART CAMPUS ASSETS</span>}
      </span>
    </Link>
  );
}

export function PageHeader({ title, eyebrow, back = false, action }: { title: string; eyebrow?: string; back?: boolean; action?: ReactNode }) {
  const router = useRouter();
  return (
    <header className="flex min-h-16 items-center gap-3 py-3">
      {back && (
        <button type="button" onClick={() => router.history.back()} className="surface-panel flex size-10 shrink-0 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-secondary" aria-label="Go back">
          <ArrowLeft className="size-5" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        {eyebrow && <p className="mb-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>}
        <h1 className="truncate font-display text-[22px] font-semibold tracking-[-0.025em]">{title}</h1>
      </div>
      {action}
    </header>
  );
}

export function SectionHeader({ title, action, to }: { title: string; action?: string; to?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="font-display text-[16px] font-semibold tracking-[-0.015em]">{title}</h2>
      {action && to && <Link to={to} className="inline-flex items-center gap-1 text-xs font-semibold text-primary">{action}<ArrowUpRight className="size-3.5" /></Link>}
    </div>
  );
}

export function StatusBadge({ status }: { status: Asset["status"] | IssueStatus | Priority | "Completed" | "Scheduled" }) {
  const tone = ["Active", "Resolved", "Completed"].includes(status)
    ? "bg-success-soft text-success"
    : ["Under maintenance", "In progress", "Scheduled", "Medium"].includes(status)
      ? "bg-primary-soft text-primary"
      : ["High", "Critical", "Out of service"].includes(status)
        ? "bg-destructive-soft text-destructive"
        : "bg-warning-soft text-warning";
  return <span className={clsx("inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-bold", tone)}>{status}</span>;
}

export function AssetIcon({ category, className }: { category: string; className?: string }) {
  return (
    <span className={clsx("flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary", className)}>
      {category === "Software" || category === "IT Equipment" ? <Cpu className="size-5" /> : <Box className="size-5" />}
    </span>
  );
}

export function AssetListItem({ asset }: { asset: Asset }) {
  return (
    <Link to="/assets/$assetId" params={{ assetId: asset.id }} className="surface-panel group flex items-center gap-3 rounded-2xl p-3.5 transition-colors hover:bg-secondary">
      <AssetIcon category={asset.category} />
      <span className="min-w-0 flex-1">
        <span className="mb-1 flex items-center gap-2">
          <span className="truncate text-[13px] font-bold">{asset.name}</span>
        </span>
        <span className="block truncate text-[11px] text-muted-foreground">{asset.id} · {asset.location}</span>
        <span className="mt-2 block"><StatusBadge status={asset.status} /></span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="surface-panel flex flex-col items-center rounded-2xl px-6 py-10 text-center">
      <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">{icon}</span>
      <h3 className="font-display text-base font-semibold">{title}</h3>
      <p className="mt-2 max-w-64 text-xs leading-5 text-muted-foreground">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ProgressBar({ value, tone = "primary" }: { value: number; tone?: "primary" | "warning" | "success" }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
      <div className={clsx("h-full rounded-full", tone === "primary" ? "bg-primary" : tone === "warning" ? "bg-warning" : "bg-success")} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export const inputClass = "w-full rounded-xl border border-input bg-background px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20";
export const primaryButtonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:opacity-90 active:scale-[0.98] disabled:opacity-50";
export const secondaryButtonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-bold text-foreground transition hover:bg-secondary active:scale-[0.98]";
