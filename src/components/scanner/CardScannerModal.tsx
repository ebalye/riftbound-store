import { useRef } from "react";
import { Camera, Loader2, RotateCcw, ScanLine, Upload, X } from "lucide-react";
import { useCameraScanner } from "@/hooks/useCameraScanner";
import { useModalTransition } from "@/hooks/useGsapAnimations";
import { ScannerMatchList } from "@/components/scanner/ScannerMatchList";
import type { CatalogCard } from "@/types/catalog";

interface CardScannerModalProps {
  open: boolean;
  cards: CatalogCard[];
  onClose: () => void;
  onSelectCard: (card: CatalogCard) => void;
}

export function CardScannerModal({
  open,
  cards,
  onClose,
  onSelectCard,
}: CardScannerModalProps) {
  const {
    videoRef,
    cameraReady,
    scanning,
    autoScan,
    setAutoScan,
    error,
    matches,
    captureAndScan,
    scanImageFile,
    resetScan,
  } = useCameraScanner(open, cards);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useModalTransition(panelRef, backdropRef, open);

  if (!open) return null;

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
    >
      <div
        ref={panelRef}
        className="w-full max-w-md space-y-4 rounded-xl border border-[#1E2235] bg-[#131624] p-5 text-slate-100 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ScanLine className="h-5 w-5 text-[#00E5FF]" />
            <h2 className="font-display text-lg font-bold">
              Riftbound Card Scanner
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoScan((v) => !v)}
              className={`font-mono rounded-md border px-2 py-1 text-[11px] font-semibold transition ${
                autoScan
                  ? "border-[#00E5FF]/50 bg-[#00E5FF]/15 text-[#00E5FF]"
                  : "border-[#262B40] bg-[#0B0D14] text-slate-400"
              }`}
            >
              Auto: {autoScan ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-[#1E2235] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="relative aspect-[5/7] max-h-80 w-full overflow-hidden rounded-lg border border-[#262B40] bg-[#0B0D14]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover"
          />
          <div
            className={`pointer-events-none absolute inset-6 rounded-lg border-2 border-dashed transition ${
              scanning
                ? "border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.35)]"
                : "border-[#00E5FF]/55"
            }`}
          />
          {autoScan && cameraReady && matches.length === 0 && (
            <span className="font-mono absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#0B0D14]/85 px-2.5 py-0.5 text-[10px] text-[#00E5FF]">
              {scanning ? "Scanning card..." : "Point camera at a card"}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!cameraReady || scanning}
            onClick={() => void captureAndScan(false)}
            className="font-mono flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#00E5FF] py-2.5 text-sm font-bold text-[#0B0D14] transition hover:brightness-110 disabled:opacity-50"
          >
            {scanning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
            {scanning ? "Reading..." : "Scan Now"}
          </button>

          <label className="font-mono inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-[#00E5FF]">
            <Upload className="h-3.5 w-3.5" />
            Upload
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void scanImageFile(file);
                e.target.value = "";
              }}
            />
          </label>

          {matches.length > 0 && (
            <button
              type="button"
              onClick={resetScan}
              className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-[#00E5FF]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Rescan
            </button>
          )}
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <ScannerMatchList
          matches={matches}
          onSelect={(card) => {
            onSelectCard(card);
            onClose();
          }}
        />
      </div>
    </div>
  );
}
