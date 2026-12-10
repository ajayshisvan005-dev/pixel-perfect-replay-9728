import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AssetxProvider } from "@/components/assetx/AssetxProvider";
import { AppShell } from "@/components/assetx/AppShell";
import { Toaster } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminSessionContext } from "@/components/admin/SessionContext";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ASSETX · Smart Campus Assets" },
      { name: "description", content: "QR-based smart asset tracking and maintenance management for educational institutions." },
      { name: "author", content: "ASSETX" },
      { property: "og:title", content: "ASSETX · Smart Campus Assets" },
      { property: "og:description", content: "Track assets, maintenance, warranties, and complaints with a simple QR scan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const separateWorkspace = pathname.startsWith("/admin") || pathname === "/auth" || pathname === "/reset-password" || pathname.startsWith("/equipment/");
  const [signedIn, setSignedIn] = useState(false);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const query = new URLSearchParams(window.location.search);
    const linkType = hash.get('type') ?? query.get('type');
    const passwordLink = linkType === 'recovery' || linkType === 'invite';
    if (passwordLink && window.location.pathname !== '/reset-password') {
      void router.navigate({ to: '/reset-password', search: Object.fromEntries(query), hash: window.location.hash.slice(1), replace: true });
    }
    void supabase.auth.getSession().then(({ data }) => {
      setSignedIn(!!data.session);
      if (data.session && passwordLink) setPasswordRecovery(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSignedIn(!!session);
      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true);
        if (window.location.pathname !== '/reset-password') void router.navigate({ to: '/reset-password', replace: true });
      }
      if (event === 'SIGNED_OUT') setPasswordRecovery(false);
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      // Auth callbacks run inside the auth lock; defer any reads until it releases.
      setTimeout(() => {
        void router.invalidate();
        if (event !== "SIGNED_OUT") void queryClient.invalidateQueries({ queryKey: ["admin-records"] });
      }, 0);
    });
    return () => subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <AssetxProvider>
        <AdminSessionContext.Provider value={{ signedIn, passwordRecovery }}>
          {separateWorkspace ? <Outlet /> : <AppShell><Outlet /></AppShell>}
        </AdminSessionContext.Provider>
        <Toaster position="top-center" richColors />
      </AssetxProvider>
    </QueryClientProvider>
  );
}
