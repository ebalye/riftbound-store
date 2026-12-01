import { supabase } from "@/lib/supabase/client";

export async function uploadPaymentProof(file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `proofs/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("payment-proofs")
    .upload(path, file, { upsert: false });
  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from("payment-proofs").getPublicUrl(path);
  return data.publicUrl;
}

export async function submitBankTransferProof(
  orderNumber: string,
  proofUrl: string,
  reference: string,
): Promise<void> {
  const { error } = await supabase.rpc("submit_bank_transfer_proof", {
    p_order_number: orderNumber,
    p_proof_url: proofUrl,
    p_reference: reference,
  });
  if (error) throw new Error(error.message);
}
