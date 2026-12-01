import { Link, useSearchParams } from "react-router-dom";
import { XCircle } from "lucide-react";

export function CheckoutFailedPage() {
  const [params] = useSearchParams();
  const orderNumber = params.get("order");

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fafafa] px-4 text-slate-900">
      <div className="max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <XCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h1 className="text-xl font-bold">Payment Not Completed</h1>
        <p className="text-sm text-slate-600">
          {orderNumber
            ? `Payment for order ${orderNumber} was cancelled or failed.`
            : "Your payment was cancelled or failed."}
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            to="/checkout"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Try Again
          </Link>
          <Link
            to="/"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Return to Store
          </Link>
        </div>
      </div>
    </div>
  );
}
