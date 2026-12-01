import { useMemo, useState } from "react";
import { ArrowDownUp, Copy, LayoutGrid, List, Minus, Plus } from "lucide-react";
import { RUNE_DOMAINS, type CatalogCard, type RuneDomain } from "@/types/catalog";
import type { DeckEntry, DeckState } from "@/types/deck";
import { CardImage } from "@/components/ui/CardImage";
import { RUNE_STYLES } from "@/lib/catalog/rune-styles";

export type DeckSortKey =
  | "energy"
  | "power"
  | "name"
  | "might"
  | "rarity"
  | "domain"
  | "set";

interface DeckListSectionProps {
  deck: DeckState;
  onCardClick: (card: CatalogCard) => void;
}

const GRID_COLS_CLASS: Record<number, string> = {
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 md:grid-cols-5",
  6: "grid-cols-2 sm:grid-cols-4 md:grid-cols-6",
};

function sortEntries(entries: DeckEntry[], sortBy: DeckSortKey, asc: boolean): DeckEntry[] {
  const dir = asc ? 1 : -1;
  return [...entries].sort((a, b) => {
    let cmp = 0;
    switch (sortBy) {
      case "energy":
        cmp = (a.card.energy ?? 99) - (b.card.energy ?? 99);
        break;
      case "power":
        cmp = (a.card.power ?? 99) - (b.card.power ?? 99);
        break;
      case "might":
        cmp = (a.card.might ?? -1) - (b.card.might ?? -1);
        break;
      case "rarity":
        cmp = a.card.rarity.localeCompare(b.card.rarity);
        break;
      case "domain":
        cmp = (a.card.domains[0] ?? "z").localeCompare(b.card.domains[0] ?? "z");
        break;
      case "set":
        cmp = a.card.setName.localeCompare(b.card.setName);
        break;
      case "name":
      default:
        cmp = a.card.name.localeCompare(b.card.name);
        break;
    }
    if (cmp !== 0) return cmp * dir;
    return a.card.name.localeCompare(b.card.name);
  });
}

type MainEntry = DeckEntry & { isChampion?: boolean };

function expandIfUnstacked(
  entries: MainEntry[],
  stackDuplicates: boolean,
): Array<{ key: string; card: CatalogCard; qty: number; isChampion?: boolean }> {
  if (stackDuplicates) {
    return entries.map((e) => ({
      key: e.isChampion ? `champ-${e.card.slug}` : e.card.slug,
      card: e.card,
      qty: e.quantity,
      isChampion: e.isChampion,
    }));
  }
  const out: Array<{ key: string; card: CatalogCard; qty: number; isChampion?: boolean }> = [];
  for (const e of entries) {
    const prefix = e.isChampion ? `champ-${e.card.slug}` : e.card.slug;
    for (let i = 0; i < e.quantity; i++) {
      out.push({ key: `${prefix}-${i}`, card: e.card, qty: 1, isChampion: e.isChampion });
    }
  }
  return out;
}

function ListRow({
  card,
  quantity,
  badge,
  onClick,
}: {
  card: CatalogCard;
  quantity: number;
  badge?: string;
  onClick: () => void;
}) {
  const domain = card.domains[0];
  const domainColor = domain ? RUNE_STYLES[domain]?.color : undefined;

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-800/90 bg-[#111113] px-3 py-2 text-left transition hover:border-zinc-500"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="font-mono w-6 shrink-0 text-xs font-bold text-zinc-400">
          ×{quantity}
        </span>
        {card.imageUrl && (
          <div className="h-7 w-7 shrink-0 overflow-hidden rounded border border-zinc-800 bg-zinc-950">
            <img src={card.imageUrl} alt="" className="h-full w-full object-cover object-top" />
          </div>
        )}
        <span className="truncate text-xs font-medium text-zinc-100 group-hover:text-white">
          {card.name}
        </span>
        {badge && (
          <span className="font-mono shrink-0 rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 text-[9px] font-bold text-zinc-300 uppercase">
            {badge}
          </span>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {card.power !== null && card.power > 0 && (
          <span
            className="font-mono inline-flex items-center gap-0.5 text-[11px] font-semibold"
            style={{ color: domainColor ?? "#a1a1aa" }}
          >
            {card.power}
          </span>
        )}
        {card.energy !== null && (
          <span className="font-mono flex h-5 w-5 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-[11px] font-bold text-white">
            {card.energy}
          </span>
        )}
      </div>
    </button>
  );
}

function RuneTile({ domain, count, listMode }: { domain: RuneDomain; count: number; listMode: boolean }) {
  const style = RUNE_STYLES[domain];
  if (listMode) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#111113] px-3 py-2">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs font-bold text-zinc-400">×{count}</span>
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: style.color }}
          />
          <span className="text-xs font-medium text-zinc-100">{style.label} Rune</span>
        </div>
      </div>
    );
  }
  return (
    <div className="relative flex aspect-[5/7] flex-col items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-[#111113] p-3 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{ background: `radial-gradient(circle at center, ${style.color}, transparent 70%)` }}
      />
      <span
        className="relative mb-2 h-8 w-8 rounded-full border border-white/20"
        style={{ backgroundColor: style.color }}
      />
      <span className="relative font-display text-xs font-bold text-white">
        {style.label} Rune
      </span>
      <span className="font-mono absolute bottom-2 rounded-full border border-zinc-700 bg-black/85 px-2.5 py-0.5 text-xs font-bold text-white">
        ×{count}
      </span>
    </div>
  );
}

export function DeckListSection({ deck, onCardClick }: DeckListSectionProps) {
  const [viewMode, setViewMode] = useState<"gallery" | "list">("gallery");
  const [stackDuplicates, setStackDuplicates] = useState(true);
  const [columns, setColumns] = useState(5);
  const [sortBy, setSortBy] = useState<DeckSortKey>("energy");
  const [sortAsc, setSortAsc] = useState(true);

  const runeEntries = useMemo(
    () =>
      RUNE_DOMAINS.filter((d) => (deck.runes[d] ?? 0) > 0).map((d) => ({
        domain: d,
        count: deck.runes[d] ?? 0,
      })),
    [deck.runes],
  );
  const runeTotal = runeEntries.reduce((s, r) => s + r.count, 0);

  const sortedMain = useMemo(() => {
    const base: MainEntry[] = [
      ...(deck.chosenChampion
        ? [{ card: deck.chosenChampion, quantity: 1, isChampion: true }]
        : []),
      ...deck.mainboard,
    ];
    return sortEntries(base, sortBy, sortAsc) as MainEntry[];
  }, [deck.chosenChampion, deck.mainboard, sortBy, sortAsc]);

  const mainItems = useMemo(
    () => expandIfUnstacked(sortedMain, stackDuplicates),
    [sortedMain, stackDuplicates],
  );

  const sortedSide = useMemo(
    () => sortEntries(deck.sideboard, sortBy, sortAsc),
    [deck.sideboard, sortBy, sortAsc],
  );

  const sideItems = useMemo(
    () => expandIfUnstacked(sortedSide, stackDuplicates),
    [sortedSide, stackDuplicates],
  );

  const mainTotal = sortedMain.reduce((s, e) => s + e.quantity, 0);
  const sideTotal = sortedSide.reduce((s, e) => s + e.quantity, 0);
  const colsClass = GRID_COLS_CLASS[columns] ?? GRID_COLS_CLASS[5];

  return (
    <div className="space-y-6">
      {/* Top Row: LEGEND + RUNES */}
      <div className="grid gap-6 md:grid-cols-[200px_1fr]">
        <div className="space-y-2.5">
          <h2 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
            Legend
          </h2>
          {deck.legend ? (
            viewMode === "list" ? (
              <ListRow card={deck.legend} quantity={1} onClick={() => onCardClick(deck.legend!)} />
            ) : (
              <button
                type="button"
                onClick={() => onCardClick(deck.legend!)}
                className="group relative block w-full max-w-[190px] overflow-hidden rounded-xl border border-zinc-800 bg-[#111113] transition hover:border-zinc-500"
              >
                <div className="aspect-[5/7]">
                  <CardImage
                    src={deck.legend.imageUrl}
                    alt={deck.legend.name}
                    variant="400w"
                    srcSetVariants={["240w", "400w", "full"]}
                    sizes="190px"
                  />
                </div>
              </button>
            )
          ) : (
            <div className="flex aspect-[5/7] max-w-[190px] items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-[#111113] text-xs text-zinc-500">
              No Legend
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
              Runes{" "}
              <span className="text-zinc-200">{runeTotal}/12</span>
            </h2>
          </div>

          {runeEntries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 bg-[#111113] p-6 text-center text-xs text-zinc-500">
              No runes selected
            </div>
          ) : viewMode === "list" ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {runeEntries.map((r) => (
                <RuneTile key={r.domain} domain={r.domain} count={r.count} listMode />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {runeEntries.map((r) => (
                <RuneTile key={r.domain} domain={r.domain} count={r.count} listMode={false} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* View Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-[#111113] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            title="List view"
            aria-label="List view"
            className={`rounded-lg p-1.5 transition ${
              viewMode === "list"
                ? "bg-white text-black"
                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
            }`}
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("gallery")}
            title="Gallery view"
            aria-label="Gallery view"
            className={`rounded-lg p-1.5 transition ${
              viewMode === "gallery"
                ? "bg-white text-black"
                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>

          <div className="mx-1 h-4 w-px bg-zinc-800" />

          <button
            type="button"
            onClick={() => setStackDuplicates((v) => !v)}
            title="Stack Duplicates"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              stackDuplicates
                ? "border-zinc-600 bg-zinc-800 text-white"
                : "border-zinc-800 text-zinc-400 hover:text-white"
            }`}
          >
            <Copy className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Stack</span>
          </button>

          {viewMode === "gallery" && (
            <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#09090B] px-1.5 py-0.5">
              <button
                type="button"
                aria-label="Fewer columns"
                onClick={() => setColumns((c) => Math.max(3, c - 1))}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="font-mono w-4 text-center text-xs text-zinc-200">
                {columns}
              </span>
              <button
                type="button"
                aria-label="More columns"
                onClick={() => setColumns((c) => Math.min(6, c + 1))}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSortAsc((v) => !v)}
            title="Toggle sort direction"
            className="rounded-lg border border-zinc-800 bg-[#09090B] p-1.5 text-zinc-400 hover:text-white"
          >
            <ArrowDownUp className="h-3.5 w-3.5" />
          </button>
          <select
            aria-label="Sort order"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as DeckSortKey)}
            className="font-mono rounded-lg border border-zinc-800 bg-[#09090B] px-2.5 py-1 text-xs text-zinc-200 focus:border-white focus:outline-none"
          >
            <option value="energy">Energy</option>
            <option value="power">Power</option>
            <option value="name">Name</option>
            <option value="might">Might</option>
            <option value="rarity">Rarity</option>
            <option value="domain">Domain</option>
            <option value="set">Set</option>
          </select>
        </div>
      </div>

      {/* BATTLEFIELDS */}
      <div className="space-y-2.5">
        <h2 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
          Battlefields <span className="text-zinc-200">{deck.battlefields.length}/3</span>
        </h2>
        {deck.battlefields.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-[#111113] p-5 text-center text-xs text-zinc-500">
            No battlefields selected
          </div>
        ) : viewMode === "list" ? (
          <div className="space-y-1.5">
            {deck.battlefields.map((bf) => (
              <ListRow key={bf.slug} card={bf} quantity={1} onClick={() => onCardClick(bf)} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {deck.battlefields.map((bf) => (
              <button
                key={bf.slug}
                type="button"
                onClick={() => onCardClick(bf)}
                className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-[#111113] transition hover:border-zinc-500"
              >
                <div className="aspect-[7/5]">
                  <CardImage
                    src={bf.imageUrl}
                    alt={bf.name}
                    variant="400w"
                    srcSetVariants={["240w", "400w", "full"]}
                    sizes="280px"
                  />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* MAIN DECK */}
      <div className="space-y-2.5">
        <h2 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
          Main Deck <span className="text-zinc-200">{mainTotal}/40</span>
        </h2>
        {mainItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-[#111113] p-8 text-center text-xs text-zinc-500">
            No cards in Main Deck yet.
          </div>
        ) : viewMode === "list" ? (
          <div className="grid gap-1.5 sm:grid-cols-2">
            {mainItems.map((item) => (
              <ListRow
                key={item.key}
                card={item.card}
                quantity={item.qty}
                badge={item.isChampion ? "Champ" : undefined}
                onClick={() => onCardClick(item.card)}
              />
            ))}
          </div>
        ) : (
          <div className={`grid gap-3 ${colsClass}`}>
            {mainItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onCardClick(item.card)}
                className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-[#111113] transition hover:-translate-y-0.5 hover:border-zinc-400"
              >
                <div className="aspect-[5/7]">
                  <CardImage
                    src={item.card.imageUrl}
                    alt={item.card.name}
                    variant="400w"
                    srcSetVariants={["240w", "400w", "full"]}
                    sizes="200px"
                  />
                </div>
                {item.isChampion && (
                  <span className="font-mono absolute top-2 left-2 rounded border border-white/30 bg-black/85 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
                    Champ
                  </span>
                )}
                {stackDuplicates && (
                  <span className="font-mono absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-zinc-700 bg-black/90 px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
                    ×{item.qty}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* SIDEBOARD */}
      <div className="space-y-2.5">
        <h2 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
          Sideboard <span className="text-zinc-200">{sideTotal}/8</span>
        </h2>
        {sideItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-[#111113] p-5 text-center text-xs text-zinc-500">
            No cards in Sideboard
          </div>
        ) : viewMode === "list" ? (
          <div className="grid gap-1.5 sm:grid-cols-2">
            {sideItems.map((item) => (
              <ListRow
                key={item.key}
                card={item.card}
                quantity={item.qty}
                onClick={() => onCardClick(item.card)}
              />
            ))}
          </div>
        ) : (
          <div className={`grid gap-3 ${colsClass}`}>
            {sideItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onCardClick(item.card)}
                className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-[#111113] transition hover:-translate-y-0.5 hover:border-zinc-400"
              >
                <div className="aspect-[5/7]">
                  <CardImage
                    src={item.card.imageUrl}
                    alt={item.card.name}
                    variant="400w"
                    srcSetVariants={["240w", "400w", "full"]}
                    sizes="200px"
                  />
                </div>
                {stackDuplicates && (
                  <span className="font-mono absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-zinc-700 bg-black/90 px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
                    ×{item.qty}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
