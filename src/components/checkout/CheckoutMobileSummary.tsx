import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { CartItem } from "@/types/store";
import { CheckoutOrderSummary } from "@/components/checkout/CheckoutOrderSummary";

interface CheckoutMobileSummaryProps {
  items: CartItem[];
  subtotalPhp: number;
  shippingFeePhp: number;
  customerNote: string;
  onCustomerNoteChange: (note: string) => void;
}

export function CheckoutMobileSummary(props: CheckoutMobileSummaryProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-slate-200 bg-[#fafafa] px-4 py-3 lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-sm font-medium text-blue-600"
      >
        <span>{open ? "Hide" : "Show"} order summary</span>
        {open ? (
          <ChevronUp className="h-4 w-4" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        )}
      </button>
      {open && (
        <div className="mt-4">
          <CheckoutOrderSummary {...props} />
        </div>
      )}
    </div>
  );
}
