import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ScanLine, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import clsx from "clsx";
import { useAssetx } from "@/components/assetx/AssetxProvider";
import { Brand, inputClass, primaryButtonClass } from "@/components/assetx/ui";

export const Route = createFileRoute("/login")({
  validateSearch: zodValidator(z.object({ asset: z.string().optional() })),
  head: () => ({
    meta: [
      { title: "Faculty Sign In · ASSETX" },
      { name: "description", content: "Secure faculty access for ASSETX asset complaints and campus management." },
      { property: "og:title", content: "Sign in to ASSETX" },
      { property: "og:description", content: "Secure access to your institution's asset workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { login } = useAssetx();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    login();
    toast.success("Welcome back, Arjun", { description: "Your campus workspace is ready." });
    if (search.asset) void navigate({ to: "/complaints/new", search: { asset: search.asset } });
    else void navigate({ to: "/" });
  }

  return (
    <div className="animate-enter flex min-h-[calc(100vh-2rem)] flex-col py-5">
      <Brand />
      <div className="my-auto py-10">
        <span className="scan-gradient float-shadow flex size-14 items-center justify-center rounded-2xl text-primary-foreground"><ShieldCheck className="size-7" /></span>
        <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Secure faculty workspace</p>
        <h1 className="mt-2 font-display text-[30px] font-semibold leading-tight tracking-[-0.04em]">Welcome back to<br />smarter asset care.</h1>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">Sign in to report issues and manage your institution's assets.</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block text-xs font-bold">Institution email<div className="relative mt-2"><Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input type="email" required defaultValue="arjun.menon@northbridge.edu" className={clsx(inputClass, "pl-10")} /></div></label>
          <label className="block text-xs font-bold">Password<div className="relative mt-2"><LockKeyhole className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input type={showPassword ? "text" : "password"} required minLength={4} defaultValue="assetx-demo" className={clsx(inputClass, "pl-10 pr-11")} /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div></label>
          <div className="flex items-center justify-between text-[10px]"><label className="flex items-center gap-2 text-muted-foreground"><input type="checkbox" defaultChecked className="accent-primary" />Keep me signed in</label><button type="button" className="font-bold text-primary">Forgot password?</button></div>
          <button type="submit" className={clsx(primaryButtonClass, "w-full")}>Sign in to ASSETX<ArrowRight className="ml-auto size-4" /></button>
        </form>
        <p className="mt-3 text-center text-[9px] text-muted-foreground">Prototype: the prefilled demo details are ready to use.</p>
      </div>
      <Link to="/scan" className="surface-panel flex items-center gap-3 rounded-2xl p-4"><span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><ScanLine className="size-5" /></span><span className="flex-1"><span className="block text-xs font-bold">Just verifying an asset?</span><span className="mt-1 block text-[10px] text-muted-foreground">Scan and view details without signing in</span></span><ArrowRight className="size-4 text-primary" /></Link>
    </div>
  );
}
