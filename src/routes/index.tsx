import { createFileRoute, ClientOnly, Link, useNavigate } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Suspense, useState, type FormEvent } from 'react';
import { ArrowRight, Boxes, ChevronRight, CircleAlert, Search, ScanLine } from 'lucide-react';
import { Brand, SectionHeader, AssetIcon, inputClass } from '@/components/assetx/ui';
import { HomeMenu } from '@/components/assetx/HomeMenu';
import { AnimatedCount } from '@/components/assetx/AnimatedCount';
import { Button } from '@/components/ui/button';
import { publicDashboardQuery } from '@/lib/admin/public-queries';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Student Home · ASSETX' },
    { name: 'description', content: 'Find campus equipment, scan asset QR codes, and follow your complaints with ASSETX.' },
    { property: 'og:title', content: 'Student Home · ASSETX' },
    { property: 'og:description', content: 'Your campus assets, QR scanner, and personal reporting shortcuts.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  loader: ({ context }) => {
    // Inventory is a supplemental student tool; do not block the page during outages.
    if (typeof window !== 'undefined') void context.queryClient.prefetchQuery(publicDashboardQuery);
  },
  component: StudentHome,
});

function CampusInventory() {
  const { data, refetch, isFetching } = useSuspenseQuery(publicDashboardQuery);
  if (!data.available) return <p role="status" className="my-5 border-y border-border py-4 text-xs text-muted-foreground">Campus inventory is temporarily unavailable. <Button variant="link" size="sm" disabled={isFetching} onClick={() => void refetch()}>Retry</Button></p>;
  return <>
    <section aria-label="Campus inventory" className="my-5 flex items-center gap-3 border-y border-border py-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary"><Boxes className="size-5"/></span>
      <div className="flex-1"><h2 className="text-xs font-semibold text-muted-foreground">Total Assets</h2><p className="mt-1 font-display text-2xl font-semibold leading-none"><AnimatedCount value={data.total}/></p></div>
      <div className="border-l border-border pl-4 text-right"><p className="font-display text-xl font-semibold text-success"><AnimatedCount value={data.active}/></p><p className="mt-1 text-[10px] text-muted-foreground">Active Assets</p></div>
    </section>
    <section className="mt-6">
      <SectionHeader title="Campus equipment"/>
      <div className="space-y-2.5">{data.assets.map(asset => <Link key={asset.id} to="/equipment/$assetId" params={{assetId: asset.id}} className="surface-panel flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-secondary">
        <AssetIcon category={asset.category}/><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{asset.name}</span><span className="mt-1 block truncate text-[10px] text-muted-foreground">{asset.id} · {asset.location}</span></span><ChevronRight className="size-4 shrink-0 text-muted-foreground"/>
      </Link>)}</div>
      {!data.assets.length && <p className="py-4 text-xs text-muted-foreground">No campus equipment registered yet.</p>}
    </section>
  </>;
}

function StudentHome() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void navigate({to: '/assets', search: {q: query.trim()}});
  }
  return <div className="animate-enter">
    <header className="flex items-center justify-between py-4"><Brand/><HomeMenu/></header>
    <section className="mb-5 mt-2"><p className="text-[10px] font-semibold uppercase text-primary">Your campus</p><h1 className="mt-2 font-display text-2xl font-semibold">Find. Scan. Stay informed.</h1><p className="mt-2 text-xs leading-5 text-muted-foreground">Campus equipment and your reports, in one place.</p></section>
    <form onSubmit={search} className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><input aria-label="Search campus assets" placeholder="Search assets, IDs or rooms" value={query} onChange={e => setQuery(e.target.value)} className={`${inputClass} pl-9 pr-12`}/><Button type="submit" variant="ghost" size="icon" aria-label="Find assets" className="absolute right-1 top-1/2 -translate-y-1/2"><ArrowRight/></Button></form>
    <Link to="/scan" className="group my-5 flex items-center gap-4 rounded-lg bg-primary-soft p-4 transition-colors hover:bg-secondary"><span className="scan-gradient flex size-12 shrink-0 items-center justify-center rounded-lg text-primary-foreground"><ScanLine className="size-6"/></span><span className="min-w-0 flex-1"><span className="block font-display text-base font-semibold">Scan an asset QR</span><span className="mt-1 block text-[11px] leading-4 text-muted-foreground">Asset details & service history</span></span><ChevronRight className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1"/></Link>
    <div className="flex items-center justify-between gap-3 border-y border-border py-4"><span className="flex items-center gap-2 text-xs font-semibold"><CircleAlert className="size-4 text-primary"/>My complaints</span><Button asChild variant="link" size="sm"><Link to="/issues">View status <ArrowRight/></Link></Button></div>
    <ClientOnly fallback={<p role="status" className="py-5 text-xs text-muted-foreground">Loading campus inventory…</p>}><Suspense fallback={<p role="status" className="py-5 text-xs text-muted-foreground">Loading campus inventory…</p>}><CampusInventory/></Suspense></ClientOnly>
  </div>;
}
