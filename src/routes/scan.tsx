import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Camera, CameraOff, CheckCircle2, Flashlight, Info, Keyboard, ScanLine } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import { useAssetx } from "@/components/assetx/AssetxProvider";
import { inputClass, PageHeader, primaryButtonClass, secondaryButtonClass } from "@/components/assetx/ui";
import { parseAssetScan } from "@/lib/asset-rules";

export const Route = createFileRoute("/scan")({
  head: () => ({
    meta: [
      { title: "QR Scanner · ASSETX" },
      { name: "description", content: "Scan an ASSETX QR code to instantly view public asset details and service history." },
      { property: "og:title", content: "ASSETX QR Scanner" },
      { property: "og:description", content: "Point, scan, and identify any registered campus asset." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ScannerPage,
});

function ScannerPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<{ stop: () => void } | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");
  const [manualId, setManualId] = useState("");
  const { assets } = useAssetx();
  const navigate = useNavigate();

  useEffect(() => () => controlsRef.current?.stop(), []);

  function openAsset(rawValue: string) {
    const id = parseAssetScan(rawValue);
    if (!id) {
      setError("This QR code is not a valid ASSETX asset code.");
      return;
    }
    if (!assets.some((asset) => asset.id === id)) {
      setError(`${id} is not in this prototype's asset register. Try AST-241.`);
      return;
    }
    controlsRef.current?.stop();
    setScanning(false);
    void navigate({ to: "/assets/$assetId", params: { assetId: id } });
  }

  async function startScanner() {
    setError("");
    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      if (!videoRef.current) return;
      setScanning(true);
      const reader = new BrowserQRCodeReader();
      const controls = await reader.decodeFromVideoDevice(undefined, videoRef.current, (result) => {
        if (result) openAsset(result.getText());
      });
      controlsRef.current = controls;
    } catch {
      setScanning(false);
      setError("Camera access is unavailable. Allow camera permission or enter the asset ID below.");
    }
  }

  function stopScanner() {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setScanning(false);
  }

  function submitManual(event: FormEvent) {
    event.preventDefault();
    openAsset(manualId);
  }

  return (
    <div className="animate-enter">
      <PageHeader title="Scan asset" eyebrow="Instant identification" />
      <div className="relative mx-auto mt-3 aspect-square w-full max-w-[320px] overflow-hidden rounded-3xl border border-primary/30 bg-card">
        <video ref={videoRef} className={clsx("absolute inset-0 size-full object-cover", scanning ? "opacity-100" : "opacity-0")} muted playsInline />
        {!scanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,var(--primary-soft),transparent_68%)] px-10 text-center">
            <span className="scan-gradient float-shadow flex size-20 items-center justify-center rounded-3xl text-primary-foreground"><ScanLine className="size-9" /></span>
            <h2 className="mt-5 font-display text-lg font-semibold">Ready to identify</h2>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">Position an asset QR code inside the frame.</p>
          </div>
        )}
        <div className="pointer-events-none absolute inset-8">
          <span className="absolute left-0 top-0 size-8 rounded-tl-xl border-l-2 border-t-2 border-primary" />
          <span className="absolute right-0 top-0 size-8 rounded-tr-xl border-r-2 border-t-2 border-primary" />
          <span className="absolute bottom-0 left-0 size-8 rounded-bl-xl border-b-2 border-l-2 border-primary" />
          <span className="absolute bottom-0 right-0 size-8 rounded-br-xl border-b-2 border-r-2 border-primary" />
          {scanning && <span className="animate-scan-line absolute left-2 right-2 top-2 h-0.5 bg-accent shadow-[0_0_14px_var(--accent)]" />}
        </div>
        <span className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-background/80 px-3 py-1.5 text-[9px] font-semibold text-muted-foreground backdrop-blur"><span className={clsx("size-1.5 rounded-full", scanning ? "bg-success" : "bg-muted-foreground")} />{scanning ? "Looking for QR code" : "Camera is off"}</span>
      </div>

      <button type="button" onClick={scanning ? stopScanner : () => void startScanner()} className={clsx(primaryButtonClass, "mt-5 w-full")}>
        {scanning ? <CameraOff className="size-4" /> : <Camera className="size-4" />}{scanning ? "Stop camera" : "Start camera scanner"}
      </button>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => openAsset("ASSETX:AST-241")} className={secondaryButtonClass}><CheckCircle2 className="size-4 text-success" />Try demo scan</button>
        <button type="button" onClick={() => setError("Torch control depends on your device camera. Use manual entry in low light.")} className={secondaryButtonClass}><Flashlight className="size-4" />Torch tips</button>
      </div>

      {error && <div role="alert" className="mt-4 flex gap-2.5 rounded-xl bg-destructive-soft p-3.5 text-[11px] leading-5 text-destructive"><Info className="mt-0.5 size-4 shrink-0" />{error}</div>}

      <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-border" /><span className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground">or enter asset ID</span><span className="h-px flex-1 bg-border" /></div>
      <form onSubmit={submitManual}>
        <div className="relative">
          <Keyboard className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={manualId} onChange={(event) => setManualId(event.target.value.toUpperCase())} className={clsx(inputClass, "pl-10 pr-24 font-mono uppercase")} placeholder="AST-241" aria-label="Asset ID" />
          <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground">Open</button>
        </div>
      </form>
      <p className="mt-5 text-center text-[10px] leading-4 text-muted-foreground">Asset details are public for easy verification.<br />You'll sign in only when reporting an issue.</p>
    </div>
  );
}
