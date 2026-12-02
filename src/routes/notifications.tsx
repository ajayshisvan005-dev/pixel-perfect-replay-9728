import { createFileRoute } from "@tanstack/react-router";
import { Bell, BellOff, CheckCheck, CircleAlert, FileBadge, Info, Wrench } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";
import { useAssetx } from "@/components/assetx/AssetxProvider";
import { EmptyState, PageHeader } from "@/components/assetx/ui";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications · ASSETX" },
      { name: "description", content: "Maintenance reminders, complaint updates, and warranty alerts from ASSETX." },
      { property: "og:title", content: "ASSETX Notifications" },
      { property: "og:description", content: "Important campus asset activity, exactly when you need it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAssetx();
  const [filter, setFilter] = useState<"All" | "Unread">("All");
  const shown = filter === "Unread" ? notifications.filter((item) => !item.read) : notifications;
  const unread = notifications.filter((item) => !item.read).length;

  return (
    <div className="animate-enter">
      <PageHeader title="Notifications" eyebrow={unread > 0 ? `${unread} unread updates` : "You're all caught up"} back action={<button type="button" onClick={markAllNotificationsRead} disabled={unread === 0} className="surface-panel flex size-10 items-center justify-center rounded-xl text-primary disabled:opacity-40" aria-label="Mark all notifications read"><CheckCheck className="size-5" /></button>} />
      <div className="mb-5 mt-2 grid grid-cols-2 rounded-xl bg-secondary p-1">{(["All", "Unread"] as const).map((item) => <button type="button" key={item} onClick={() => setFilter(item)} className={clsx("rounded-lg py-2.5 text-xs font-bold", filter === item ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}>{item}{item === "Unread" && unread > 0 ? ` (${unread})` : ""}</button>)}</div>
      <div className="space-y-2.5">{shown.map((notification) => {
        const Icon = notification.type === "maintenance" ? Wrench : notification.type === "warranty" ? FileBadge : notification.type === "issue" ? CircleAlert : Info;
        return <button type="button" key={notification.id} onClick={() => markNotificationRead(notification.id)} className={clsx("surface-panel flex w-full gap-3 rounded-2xl p-4 text-left transition", !notification.read && "border-primary/25 bg-primary-soft/45")}><span className={clsx("flex size-10 shrink-0 items-center justify-center rounded-xl", notification.type === "issue" ? "bg-destructive-soft text-destructive" : notification.type === "warranty" ? "bg-warning-soft text-warning" : "bg-primary-soft text-primary")}><Icon className="size-[18px]" /></span><span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className="flex-1 text-xs font-bold">{notification.title}</span>{!notification.read && <span className="size-2 rounded-full bg-primary" />}</span><span className="mt-1.5 block text-[11px] leading-5 text-muted-foreground">{notification.body}</span><span className="mt-2 block text-[9px] font-medium text-muted-foreground">{notification.time}</span></span></button>;
      })}</div>
      {shown.length === 0 && <EmptyState icon={<BellOff className="size-6" />} title="No unread notifications" body="You're completely caught up. New maintenance and complaint updates will appear here." />}
      <p className="mt-6 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground"><Bell className="size-3" />Tap a notification to mark it as read</p>
    </div>
  );
}
