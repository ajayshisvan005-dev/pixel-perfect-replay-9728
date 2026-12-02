import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { initialAssets, initialIssues, initialNotifications, type AppNotification, type Asset, type AssetStatus, type Issue, type Priority } from "@/lib/assetx-data";

export type Theme = "light" | "dark" | "system";

interface NewAssetInput {
  name: string;
  category: string;
  serialNumber: string;
  location: string;
  building: string;
  value: string;
  warrantyExpiry: string;
}

interface NewComplaintInput {
  assetId: string;
  title: string;
  category: string;
  priority: Priority;
  description: string;
}

interface AssetxContextValue {
  assets: Asset[];
  issues: Issue[];
  notifications: AppNotification[];
  isAuthenticated: boolean;
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  login: () => void;
  logout: () => void;
  addAsset: (input: NewAssetInput) => Asset;
  addComplaint: (input: NewComplaintInput) => Issue;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AssetxContext = createContext<AssetxContextValue | null>(null);

function readStored<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AssetxProvider({ children }: { children: ReactNode }) {
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [issues, setIssues] = useState<Issue[]>(initialIssues);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [theme, setThemeState] = useState<Theme>("dark");
  const [systemDark, setSystemDark] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setAssets(readStored("assetx-assets", initialAssets));
    setIssues(readStored("assetx-issues", initialIssues));
    setIsAuthenticated(readStored("assetx-authenticated", true));
    setThemeState(readStored<Theme>("assetx-theme", "dark"));
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(media.matches);
    const update = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener("change", update);
    setHydrated(true);
    return () => media.removeEventListener("change", update);
  }, []);

  const resolvedTheme = theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
    document.documentElement.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("assetx-theme", JSON.stringify(theme));
  }, [theme, hydrated]);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("assetx-assets", JSON.stringify(assets));
  }, [assets, hydrated]);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("assetx-issues", JSON.stringify(issues));
  }, [issues, hydrated]);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("assetx-authenticated", JSON.stringify(isAuthenticated));
  }, [isAuthenticated, hydrated]);

  const setTheme = useCallback((next: Theme) => setThemeState(next), []);
  const toggleTheme = useCallback(() => setThemeState(resolvedTheme === "dark" ? "light" : "dark"), [resolvedTheme]);
  const login = useCallback(() => setIsAuthenticated(true), []);
  const logout = useCallback(() => setIsAuthenticated(false), []);

  const addAsset = useCallback((input: NewAssetInput) => {
    const asset: Asset = {
      ...input,
      id: `AST-${String(Date.now()).slice(-6)}`,
      status: "Active" as AssetStatus,
      purchaseDate: "02 Dec 2026",
      lastService: "Not serviced yet",
      nextService: "Not scheduled",
      assignedTo: "Central Inventory",
      description: "Recently registered institutional asset.",
      maintenance: [],
    };
    setAssets((current) => [asset, ...current]);
    return asset;
  }, []);

  const addComplaint = useCallback((input: NewComplaintInput) => {
    const issue: Issue = {
      ...input,
      id: `CMP-${1050 + issues.length}`,
      status: "Reported",
      reportedBy: "Arjun Menon",
      reportedAt: "Just now",
    };
    setIssues((current) => [issue, ...current]);
    return issue;
  }, [issues.length]);

  const value = useMemo<AssetxContextValue>(() => ({
    assets,
    issues,
    notifications,
    isAuthenticated,
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
    login,
    logout,
    addAsset,
    addComplaint,
    markNotificationRead: (id) => setNotifications((current) => current.map((item) => item.id === id ? { ...item, read: true } : item)),
    markAllNotificationsRead: () => setNotifications((current) => current.map((item) => ({ ...item, read: true }))),
  }), [assets, issues, notifications, isAuthenticated, theme, resolvedTheme, setTheme, toggleTheme, login, logout, addAsset, addComplaint]);

  return <AssetxContext.Provider value={value}>{children}</AssetxContext.Provider>;
}

export function useAssetx() {
  const context = useContext(AssetxContext);
  if (!context) throw new Error("useAssetx must be used inside AssetxProvider");
  return context;
}
