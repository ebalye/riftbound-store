import { formatPhp } from "@/lib/format";

interface DashboardKpiCardsProps {
  paidRevenuePhp: number;
  unfulfilledPaidCount: number;
  totalOrdersCount: number;
  activeStockCount: number;
}

export function DashboardKpiCards({
  paidRevenuePhp,
  unfulfilledPaidCount,
  totalOrdersCount,
  activeStockCount,
}: DashboardKpiCardsProps) {
  const cards = [
    { label: "Total Paid Revenue", value: formatPhp(paidRevenuePhp) },
    { label: "Unfulfilled (Paid)", value: String(unfulfilledPaidCount) },
    { label: "Total Orders", value: String(totalOrdersCount) },
    { label: "Active Stock Copies", value: String(activeStockCount) },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-[#1E2235] bg-[#131624] p-4"
        >
          <p className="font-mono text-xs text-slate-400">{card.label}</p>
          <p className="font-display mt-1 text-2xl font-bold text-white">
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
