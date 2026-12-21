import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { PackageSearch, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { useAssetx } from "@/components/assetx/AssetxProvider";
import { AssetListItem, EmptyState, inputClass, PageHeader, primaryButtonClass } from "@/components/assetx/ui";
import { categories } from "@/lib/assetx-data";
import clsx from "clsx";

export const Route = createFileRoute("/assets/")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({ q: typeof search["q"] === "string" ? search["q"] : "" }),
  head: () => ({
    meta: [
      { title: "Asset Register · ASSETX" },
      { name: "description", content: "Search, filter, register, and manage every institutional asset in ASSETX." },
      { property: "og:title", content: "ASSETX Asset Register" },
      { property: "og:description", content: "A complete, searchable register of campus equipment and software." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AssetsPage,
});

function AssetsPage() {
  const { assets, addAsset } = useAssetx();
  const { q } = Route.useSearch();
  const query = q ?? "";
  const setQuery = (q: string) => { void navigate({ to: "/assets", search: { q }, replace: true }); };
  const [category, setCategory] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const navigate = useNavigate();

  const filtered = useMemo(() => assets.filter((asset) => {
    const matchesQuery = `${asset.name} ${asset.id} ${asset.serialNumber} ${asset.location}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (category === "All" || asset.category === category);
  }), [assets, query, category]);

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const asset = addAsset({
      name: String(data.get("name")),
      category: String(data.get("category")),
      serialNumber: String(data.get("serialNumber")),
      location: String(data.get("location")),
      building: String(data.get("building")),
      value: String(data.get("value")),
      warrantyExpiry: String(data.get("warrantyExpiry")),
    });
    setShowAdd(false);
    toast.success("Asset registered", { description: `${asset.id} is ready with its unique QR identity.` });
    void navigate({ to: "/assets/$assetId", params: { assetId: asset.id } });
  }

  return (
    <div className="animate-enter">
      <PageHeader title="Asset register" eyebrow="Central inventory" action={<button type="button" onClick={() => setShowAdd(true)} className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground" aria-label="Register new asset"><Plus className="size-5" /></button>} />
      <div className="relative mt-2">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} className={clsx(inputClass, "pl-10 pr-11")} placeholder="Search name, ID, serial or room" aria-label="Search assets" />
        <SlidersHorizontal className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
      <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {categories.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} className={clsx("shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-semibold transition", category === item ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground")}>{item}</button>)}
      </div>
      <div className="mb-3 mt-5 flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground">{filtered.length} {filtered.length === 1 ? "asset" : "assets"} shown</p>
        <p className="text-[10px] text-muted-foreground">Updated just now</p>
      </div>
      <div className="space-y-2.5">
        {filtered.map((asset) => <AssetListItem key={asset.id} asset={asset} />)}
      </div>
      {filtered.length === 0 && <EmptyState icon={<PackageSearch className="size-6" />} title="No matching assets" body="Try another search or category, or register a new asset to add it to the campus inventory." action={<button type="button" onClick={() => { setQuery(""); setCategory("All"); }} className={primaryButtonClass}>Clear filters</button>} />}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/70 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label="Register new asset">
          <form onSubmit={handleAdd} className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-border bg-card p-5 shadow-2xl sm:rounded-3xl">
            <div className="mb-5 flex items-center justify-between">
              <div><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary">New inventory item</p><h2 className="mt-1 font-display text-xl font-semibold">Register an asset</h2></div>
              <button type="button" onClick={() => setShowAdd(false)} className="flex size-9 items-center justify-center rounded-xl bg-secondary" aria-label="Close"><X className="size-4" /></button>
            </div>
            <div className="space-y-3.5">
              <label className="block text-xs font-semibold">Asset name<input required name="name" className={clsx(inputClass, "mt-2")} placeholder="e.g. BenQ Classroom Projector" /></label>
              <label className="block text-xs font-semibold">Category<select required name="category" className={clsx(inputClass, "mt-2")}>{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label>
              <label className="block text-xs font-semibold">Serial number<input required name="serialNumber" className={clsx(inputClass, "mt-2")} placeholder="Manufacturer serial number" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold">Room / area<input required name="location" className={clsx(inputClass, "mt-2")} placeholder="Room 204" /></label>
                <label className="block text-xs font-semibold">Building<input required name="building" className={clsx(inputClass, "mt-2")} placeholder="Block A" /></label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold">Purchase value<input required name="value" className={clsx(inputClass, "mt-2")} placeholder="₹45,000" /></label>
                <label className="block text-xs font-semibold">Warranty until<input required name="warrantyExpiry" className={clsx(inputClass, "mt-2")} placeholder="02 Dec 2028" /></label>
              </div>
            </div>
            <button type="submit" className={clsx(primaryButtonClass, "mt-6 w-full")}><Plus className="size-4" />Create asset & QR code</button>
          </form>
        </div>
      )}
    </div>
  );
}
