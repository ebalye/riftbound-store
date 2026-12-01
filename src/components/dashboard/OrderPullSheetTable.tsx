import type { OrderItem } from "@/types/store";
import { formatPhp } from "@/lib/format";

export function OrderPullSheetTable({ items }: { items: OrderItem[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <h2 className="mb-3 text-sm font-semibold text-slate-300">
        Cards in Order (Pull-Sheet)
      </h2>
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-slate-400">
          <tr>
            <th className="pb-2">Card</th>
            <th className="pb-2">Code</th>
            <th className="pb-2">Qty</th>
            <th className="pb-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-t border-slate-800">
              <td className="py-2.5">
                <div className="flex items-center gap-2.5">
                  <img
                    src={item.image_url ?? "/placeholder-card.png"}
                    alt={item.card_name}
                    className="h-11 w-8 rounded object-cover"
                  />
                  <div>
                    <p className="font-medium text-white">{item.card_name}</p>
                    <p className="text-xs text-slate-400">
                      {item.condition} · {item.finish}
                    </p>
                  </div>
                </div>
              </td>
              <td className="py-2.5 text-xs text-slate-300">
                {item.public_code}
              </td>
              <td className="py-2.5 font-semibold">{item.quantity}</td>
              <td className="py-2.5 text-right font-semibold text-amber-300">
                {formatPhp(Number(item.line_total_php))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
