import { useCallback, useEffect, useRef, useState } from "react";
import { recognizeCardText } from "@/services/card-ocr";
import { matchScannedTextToCards } from "@/lib/catalog/match-scanned-card";
import type { CatalogCard } from "@/types/catalog";

function captureCardGuideCanvas(video: HTMLVideoElement): HTMLCanvasElement | null {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (vw === 0 || vh === 0) return null;

  const targetW = Math.min(vw * 0.82, vh * 0.86 * (5 / 7));
  const targetH = targetW * (7 / 5);
  const sx = Math.max(0, (vw - targetW) / 2);
  const sy = Math.max(0, (vh - targetH) / 2);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(targetW);
  canvas.height = Math.round(targetH);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.filter = "grayscale(1) contrast(1.35)";
  ctx.drawImage(video, sx, sy, targetW, targetH, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function openCameraStream(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 } },
      audio: false,
    });
  } catch {
    return await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });
  }
}

export function useCameraScanner(active: boolean, cards: CatalogCard[]) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanningRef = useRef(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [autoScan, setAutoScan] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<CatalogCard[]>([]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraReady(false);
  }, []);

  useEffect(() => {
    if (!active) {
      stopCamera();
      setMatches([]);
      setError(null);
      return;
    }

    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setError("Camera requires HTTPS or localhost. Use Upload Photo below.");
      return;
    }

    let cancelled = false;
    openCameraStream()
      .then(async (stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => undefined);
        }
        setCameraReady(true);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const name = err instanceof DOMException ? err.name : "";
        if (name === "NotAllowedError") {
          setError("Camera permission denied. Allow camera access or upload a photo.");
        } else if (name === "NotFoundError") {
          setError("No camera found on this device. Use Upload Photo below.");
        } else {
          setError(`Camera unavailable (${name || "error"}). Try Upload Photo.`);
        }
      });

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [active, stopCamera]);

  const runOcrOnCanvas = useCallback(
    async (canvas: HTMLCanvasElement, silent: boolean) => {
      scanningRef.current = true;
      setScanning(true);
      if (!silent) setError(null);
      try {
        const text = await recognizeCardText(canvas);
        const found = matchScannedTextToCards(text, cards);
        if (found.length > 0) {
          setMatches(found);
          setError(null);
        } else if (!silent) {
          setError("No matching card found. Hold steady or try better lighting.");
        }
      } catch (err) {
        if (!silent) setError(err instanceof Error ? err.message : "Scan failed");
      } finally {
        scanningRef.current = false;
        setScanning(false);
      }
    },
    [cards],
  );

  const captureAndScan = useCallback(
    async (silent = false) => {
      const video = videoRef.current;
      if (!video || scanningRef.current) return;
      const canvas = captureCardGuideCanvas(video);
      if (canvas) await runOcrOnCanvas(canvas, silent);
    },
    [runOcrOnCanvas],
  );

  const scanImageFile = useCallback(
    async (file: File) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = async () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.filter = "grayscale(1) contrast(1.35)";
          ctx.drawImage(img, 0, 0);
          await runOcrOnCanvas(canvas, false);
        }
        URL.revokeObjectURL(url);
      };
      img.src = url;
    },
    [runOcrOnCanvas],
  );

  useEffect(() => {
    if (!active || !cameraReady || !autoScan || matches.length > 0) return;
    const timer = setInterval(() => void captureAndScan(true), 1200);
    return () => clearInterval(timer);
  }, [active, cameraReady, autoScan, matches.length, captureAndScan]);

  const resetScan = useCallback(() => {
    setMatches([]);
    setError(null);
  }, []);

  return {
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
  };
}
