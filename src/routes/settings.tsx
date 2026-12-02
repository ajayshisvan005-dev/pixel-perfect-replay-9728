import { createFileRoute } from "@tanstack/react-router";
import { Bell, Check, ChevronRight, Database, Info, Laptop, LockKeyhole, Moon, ScanLine, Sun, Vibrate } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";
import { useAssetx, type Theme } from "@/components/assetx/AssetxProvider";
import { PageHeader } from "@/components/assetx/ui";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings · ASSETX" },
      { name: "description", content: "Personalize ASSETX appearance, scanner feedback, and notification preferences." },
      { property: "og:title", content: "ASSETX Settings" },
      { property: "og:description", content: "Make your campus asset workspace work your way." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onChange} className={clsx("relative h-6 w-11 rounded-full transition-colors", checked ? "bg-primary" : "bg-secondary")}><span className={clsx("absolute top-0.5 size-5 rounded-full bg-primary-foreground shadow transition-transform", checked ? "translate-x-[22px]" : "translate-x-0.5")} /></button>;
}

function SettingsPage() {
  const { theme, setTheme } = useAssetx();
  const [preferences, setPreferences] = useState({ maintenance: true, complaints: true, warranty: true, sound: false, vibration: true });
  const update = (key: keyof typeof preferences) => setPreferences((current) => ({ ...current, [key]: !current[key] }));
  const themes: { value: Theme; label: string; icon: typeof Sun }[] = [{ value: "light", label: "Light", icon: Sun }, { value: "dark", label: "Dark", icon: Moon }, { value: "system", label: "System", icon: Laptop }];

  return (
    <div className="animate-enter">
      <PageHeader title="Settings" eyebrow="Your workspace" back />
      <section className="mt-2"><h2 className="mb-3 font-display text-base font-semibold">Appearance</h2><div className="surface-panel rounded-2xl p-4"><p className="text-xs font-bold">App theme</p><p className="mt-1 text-[10px] text-muted-foreground">Choose the look that works best for you.</p><div className="mt-4 grid grid-cols-3 gap-2">{themes.map((item) => <button key={item.value} type="button" onClick={() => setTheme(item.value)} className={clsx("relative flex flex-col items-center gap-2 rounded-xl border py-3.5 text-[10px] font-bold transition", theme === item.value ? "border-primary bg-primary-soft text-primary" : "border-border bg-background text-muted-foreground")}><item.icon className="size-5" />{item.label}{theme === item.value && <span className="absolute right-1.5 top-1.5 flex size-3.5 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="size-2.5" /></span>}</button>)}</div></div></section>
      <section className="mt-6"><h2 className="mb-3 font-display text-base font-semibold">Notifications</h2><div className="surface-panel rounded-2xl px-4">{[
        { key: "maintenance" as const, title: "Maintenance reminders", body: "Upcoming and overdue service tasks", icon: Bell },
        { key: "complaints" as const, title: "Complaint updates", body: "Assignments and resolution activity", icon: Bell },
        { key: "warranty" as const, title: "Warranty & license alerts", body: "Renewal reminders before expiry", icon: Bell },
      ].map((item, index) => <div key={item.key} className={clsx("flex items-center gap-3 py-4", index > 0 && "border-t border-border")}><span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary"><item.icon className="size-4" /></span><div className="flex-1"><p className="text-xs font-bold">{item.title}</p><p className="mt-1 text-[10px] text-muted-foreground">{item.body}</p></div><Toggle checked={preferences[item.key]} onChange={() => update(item.key)} label={item.title} /></div>)}</div></section>
      <section className="mt-6"><h2 className="mb-3 font-display text-base font-semibold">Scanner feedback</h2><div className="surface-panel rounded-2xl px-4"><div className="flex items-center gap-3 py-4"><span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary"><ScanLine className="size-4" /></span><div className="flex-1"><p className="text-xs font-bold">Scan sound</p><p className="mt-1 text-[10px] text-muted-foreground">Play a tone after successful scans</p></div><Toggle checked={preferences.sound} onChange={() => update("sound")} label="Scan sound" /></div><div className="flex items-center gap-3 border-t border-border py-4"><span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary"><Vibrate className="size-4" /></span><div className="flex-1"><p className="text-xs font-bold">Haptic feedback</p><p className="mt-1 text-[10px] text-muted-foreground">Vibrate when an asset is identified</p></div><Toggle checked={preferences.vibration} onChange={() => update("vibration")} label="Haptic feedback" /></div></div></section>
      <section className="mt-6"><h2 className="mb-3 font-display text-base font-semibold">System</h2><div className="surface-panel rounded-2xl px-4">{[{ icon: LockKeyhole, label: "Security & active sessions" }, { icon: Database, label: "Data & synchronization" }, { icon: Info, label: "About ASSETX" }].map((item, index) => <button key={item.label} type="button" className={clsx("flex w-full items-center gap-3 py-4 text-left", index > 0 && "border-t border-border")}><item.icon className="size-4 text-muted-foreground" /><span className="flex-1 text-xs font-semibold">{item.label}</span><ChevronRight className="size-4 text-muted-foreground" /></button>)}</div></section>
      <div className="py-7 text-center"><p className="font-display text-xs font-bold tracking-[0.12em]">ASSET<span className="text-primary">X</span></p><p className="mt-1 text-[9px] text-muted-foreground">Version 1.0.0 · Smart Campus Assets</p></div>
    </div>
  );
}
