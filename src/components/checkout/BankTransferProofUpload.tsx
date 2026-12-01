import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import {
  submitBankTransferProof,
  uploadPaymentProof,
} from "@/services/payment-proof";

interface BankTransferProofUploadProps {
  orderNumber: string;
  existingProofUrl: string | null;
  existingReference: string | null;
  onSubmitted: (proofUrl: string, reference: string) => void;
}

export function BankTransferProofUpload({
  orderNumber,
  existingProofUrl,
  existingReference,
  onSubmitted,
}: BankTransferProofUploadProps) {
  const [reference, setReference] = useState(existingReference ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const url = await uploadPaymentProof(file);
      await submitBankTransferProof(orderNumber, url, reference);
      onSubmitted(url, reference);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload proof");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-slate-700">
      <p className="font-semibold text-slate-900">
        Bank Transfer — Pending Admin Verification
      </p>
      <p>
        Upload your transfer receipt so our admin can verify your payment and
        confirm your order.
      </p>

      {existingProofUrl && (
        <a
          href={existingProofUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-block text-blue-600 underline"
        >
          View uploaded proof of payment
        </a>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="Reference # or sender name"
          className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
        />
        <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5" />
          )}
          {existingProofUrl ? "Replace Proof" : "Upload Proof"}
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleUpload(file);
            }}
          />
        </label>
      </div>
      {error && <p className="text-rose-600">{error}</p>}
    </div>
  );
}
