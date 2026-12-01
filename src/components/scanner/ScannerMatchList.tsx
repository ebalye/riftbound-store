import type { CatalogCard } from "@/types/catalog";

interface ScannerMatchListProps {
  matches: CatalogCard[];
  onSelect: (card: CatalogCard) => void;
}

export function ScannerMatchList({ matches, onSelect }: ScannerMatchListProps) {
  if (matches.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <p className="font-mono text-[11px] text-slate-400 uppercase">
        Matched Cards
      </p>
      <div className="max-h-40 space-y-1.5 overflow-y-auto">
        {matches.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelect(card)}
            className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#262B40] bg-[#0B0D14] p-2 text-left text-xs hover:border-[#00E5FF]"
          >
            <div className="flex items-center gap-2.5">
              {card.imageUrl && (
                <img
                  src={card.imageUrl}
                  alt={card.name}
                  className="h-10 w-7 rounded object-cover"
                />
              )}
              <div>
                <p className="font-semibold text-white">{card.name}</p>
                <p className="text-[11px] text-slate-400">{card.setName}</p>
              </div>
            </div>
            <span className="font-mono text-[#F5B841]">{card.publicCode}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
