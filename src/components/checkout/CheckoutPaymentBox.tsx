import { useState } from "react";
import { Building2, ExternalLink, Loader2, Lock, Upload } from "lucide-react";
import type { PaymentMethod } from "@/types/store";
import { FEATURES } from "@/lib/features";
import { uploadPaymentProof } from "@/services/payment-proof";

interface CheckoutPaymentBoxProps {
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  bankReference: string;
  onBankReferenceChange: (ref: string) => void;
  paymentProofUrl: string;
  onPaymentProofUrlChange: (url: string) => void;
}

const CHANNELS = ["GCash", "Maya", "QRPH", "Visa/MC", "BPI/UB"];

export function CheckoutPaymentBox({
  paymentMethod,
  onPaymentMethodChange,
  bankReference,
  onBankReferenceChange,
  paymentProofUrl,
  onPaymentProofUrlChange,
}: CheckoutPaymentBoxProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setUploading(true);
    setUploadError(null);
    try {
      const url = await uploadPaymentProof(file);
      onPaymentProofUrlChange(url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const xenditEnabled = FEATURES.xenditCheckout;

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113]">
      <label
        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 ${
          !xenditEnabled
            ? "cursor-not-allowed opacity-50"
            : paymentMethod === "xendit"
              ? "cursor-pointer bg-zinc-900/90"
              : "cursor-pointer hover:bg-zinc-900/40"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <input
            type="radio"
            name="paymentMethod"
            disabled={!xenditEnabled}
            checked={xenditEnabled && paymentMethod === "xendit"}
            onChange={() => xenditEnabled && onPaymentMethodChange("xendit")}
            className="h-4 w-4 accent-white"
          />
          <Lock className="h-4 w-4 text-zinc-400" />
          <span className="text-sm font-semibold text-white">
            Xendit Secure Checkout
          </span>
        </div>
        {xenditEnabled ? (
          <div className="flex flex-wrap gap-1">
            {CHANNELS.map((ch) => (
              <span
                key={ch}
                className="rounded border border-zinc-700 bg-zinc-950 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-300"
              >
                {ch}
              </span>
            ))}
          </div>
        ) : (
          <span className="rounded-full border border-zinc-700 bg-zinc-950 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
            Coming Soon
          </span>
        )}
      </label>

      {xenditEnabled && paymentMethod === "xendit" && (
        <div className="flex flex-col items-center gap-2 border-t border-zinc-800 bg-zinc-950 px-6 py-4 text-center">
          <ExternalLink className="h-6 w-6 text-zinc-400" />
          <p className="max-w-sm text-xs leading-relaxed text-zinc-400">
            After clicking <strong className="text-white">Pay now</strong>, you will be redirected to
            Xendit Secure Checkout to complete your purchase in PHP (₱).
          </p>
        </div>
      )}

      <label
        className={`flex cursor-pointer items-center justify-between gap-2 border-t border-zinc-800 px-4 py-3.5 ${
          paymentMethod === "bank_transfer"
            ? "bg-zinc-900/90"
            : "hover:bg-zinc-900/40"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <input
            type="radio"
            name="paymentMethod"
            checked={paymentMethod === "bank_transfer"}
            onChange={() => onPaymentMethodChange("bank_transfer")}
            className="h-4 w-4 accent-white"
          />
          <Building2 className="h-4 w-4 text-zinc-300" />
          <span className="text-sm font-semibold text-white">
            Bank Transfer (Manual Verification)
          </span>
        </div>
        <span className="text-[11px] font-medium text-zinc-400">
          Direct
        </span>
      </label>

      {paymentMethod === "bank_transfer" && (
        <div className="space-y-3 border-t border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-300">
          <div className="rounded-xl border border-zinc-800 bg-[#111113] p-3 leading-relaxed">
            <p className="font-semibold text-white">
              Bank Transfer Instructions
            </p>
            <p className="text-zinc-300">BPI / UnionBank / InstaPay — Karl Evalle Store</p>
            <p className="text-zinc-400">
              Your order status will be set to <strong className="text-white">Pending</strong> until
              your uploaded proof of payment is verified.
            </p>
          </div>

          <input
            type="text"
            value={bankReference}
            onChange={(e) => onBankReferenceChange(e.target.value)}
            placeholder="Reference number or sender account name (optional)"
            className="w-full rounded-xl border border-zinc-800 bg-[#111113] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-white focus:outline-none"
          />

          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-700 bg-[#111113] px-3.5 py-2 font-medium text-white transition hover:border-white">
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {uploading ? "Uploading..." : "Upload Proof of Payment"}
              <input
                type="file"
                accept="image/*"
                disabled={uploading}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                }}
              />
            </label>
            {paymentProofUrl && (
              <span className="font-medium text-emerald-400">
                Proof attached
              </span>
            )}
          </div>
          {uploadError && <p className="text-rose-400">{uploadError}</p>}
        </div>
      )}
    </div>
  );
}
