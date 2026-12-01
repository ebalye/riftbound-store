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
    <div className="overflow-hidden rounded-md border border-slate-300 bg-white">
      <label
        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 ${
          !xenditEnabled
            ? "cursor-not-allowed bg-slate-50/70 opacity-55"
            : paymentMethod === "xendit"
              ? "cursor-pointer bg-blue-50/60"
              : "cursor-pointer hover:bg-slate-50"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <input
            type="radio"
            name="paymentMethod"
            disabled={!xenditEnabled}
            checked={xenditEnabled && paymentMethod === "xendit"}
            onChange={() => xenditEnabled && onPaymentMethodChange("xendit")}
            className="h-4 w-4 accent-blue-600"
          />
          <Lock className={`h-4 w-4 ${xenditEnabled ? "text-blue-600" : "text-slate-400"}`} />
          <span className="text-sm font-semibold text-slate-900">
            Xendit Secure Checkout
          </span>
        </div>
        {xenditEnabled ? (
          <div className="flex flex-wrap gap-1">
            {CHANNELS.map((ch) => (
              <span
                key={ch}
                className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-700"
              >
                {ch}
              </span>
            ))}
          </div>
        ) : (
          <span className="rounded-full border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Coming Soon
          </span>
        )}
      </label>

      {xenditEnabled && paymentMethod === "xendit" && (
        <div className="flex flex-col items-center gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4 text-center">
          <ExternalLink className="h-6 w-6 text-slate-400" />
          <p className="max-w-sm text-xs leading-relaxed text-slate-600">
            After clicking <strong>Pay now</strong>, you will be redirected to
            Xendit Secure Checkout to complete your purchase in PHP (₱).
          </p>
        </div>
      )}

      <label
        className={`flex cursor-pointer items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 ${
          paymentMethod === "bank_transfer"
            ? "bg-blue-50/60"
            : "hover:bg-slate-50"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <input
            type="radio"
            name="paymentMethod"
            checked={paymentMethod === "bank_transfer"}
            onChange={() => onPaymentMethodChange("bank_transfer")}
            className="h-4 w-4 accent-blue-600"
          />
          <Building2 className="h-4 w-4 text-slate-700" />
          <span className="text-sm font-semibold text-slate-900">
            Bank Transfer (Manual Verification)
          </span>
        </div>
        <span className="text-[11px] font-medium text-slate-500">
          No Xendit
        </span>
      </label>

      {paymentMethod === "bank_transfer" && (
        <div className="space-y-3 border-t border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
          <div className="rounded border border-slate-200 bg-white p-3 leading-relaxed">
            <p className="font-semibold text-slate-900">
              Bank Transfer Instructions
            </p>
            <p>BPI / UnionBank / InstaPay — Account Name: Riftbound Vault</p>
            <p className="text-slate-500">
              Your order status will be set to <strong>Pending</strong> until an
              admin verifies your uploaded proof of payment.
            </p>
          </div>

          <input
            type="text"
            value={bankReference}
            onChange={(e) => onBankReferenceChange(e.target.value)}
            placeholder="Reference number or sender account name (optional)"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          />

          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 font-medium text-slate-800 hover:bg-slate-100">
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
              <span className="font-medium text-emerald-700">
                Proof attached
              </span>
            )}
          </div>
          {uploadError && <p className="text-rose-600">{uploadError}</p>}
        </div>
      )}
    </div>
  );
}
