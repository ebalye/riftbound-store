import { useCallback, useEffect, useMemo, useState } from "react";
import type { CatalogCard, RuneDomain } from "@/types/catalog";
import type { DeckMatchLog, DeckMatchup, DeckState, DeckVisibility } from "@/types/deck";
import { appendDeckVersion, ensureInitialVersion } from "@/lib/deckbuilder/versions";
import { useAuthUser } from "@/hooks/useAuthUser";
import {
  deleteCloudDeck,
  fetchUserCloudDecks,
  upsertCloudDeck,
} from "@/services/cloud-decks";
import {
  BATTLEFIELD_COUNT,
  getCombinedCardCount,
  getMatchingChampionsForLegend,
  getMaxCopies,
  isCardLegalForMainOrSide,
  MAX_SIDEBOARD_SIZE,
  RUNE_DECK_SIZE,
  validateDeck,
} from "@/lib/deckbuilder/rules";
import {
  createEmptyDeck,
  listSavedDecks,
  removeSavedDeck,
  upsertSavedDeck,
} from "@/services/decks";
import { parseAndImportDeckText } from "@/lib/deckbuilder/import-deck";

export function useDeckbuilder(allCards: CatalogCard[]) {
  const { user } = useAuthUser();
  const [savedDecks, setSavedDecks] = useState<DeckState[]>(listSavedDecks);
  const [deck, setDeck] = useState<DeckState | null>(null);

  useEffect(() => {
    if (!user) return;
    void fetchUserCloudDecks(user.id).then((cloud) => {
      if (cloud.length > 0) setSavedDecks(cloud);
    });
  }, [user]);

  const updateActiveDeck = useCallback(
    (updater: (prev: DeckState) => DeckState) => {
      setDeck((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        setSavedDecks(upsertSavedDeck(next));
        if (user) void upsertCloudDeck(user.id, next);
        return next;
      });
    },
    [user],
  );

  const createNewDeck = useCallback(() => {
    const fresh = createEmptyDeck();
    setSavedDecks(upsertSavedDeck(fresh));
    setDeck(fresh);
  }, []);

  const openDeck = useCallback(
    (id: string) => {
      const found = savedDecks.find((d) => d.id === id);
      if (found) {
        const initialized = ensureInitialVersion(found);
        setDeck(initialized);
      }
    },
    [savedDecks],
  );

  const commitVersion = useCallback(
    (label?: string) => {
      updateActiveDeck((prev) => appendDeckVersion(prev, label));
    },
    [updateActiveDeck],
  );

  const cycleVisibility = useCallback(() => {
    const order: DeckVisibility[] = ["private", "unlisted", "public"];
    updateActiveDeck((prev) => {
      const current: DeckVisibility =
        prev.visibility ?? (prev.isPublic ? "public" : "unlisted");
      const next = order[(order.indexOf(current) + 1) % order.length];
      return { ...prev, visibility: next, isPublic: next === "public" };
    });
  }, [updateActiveDeck]);

  const saveGuide = useCallback(
    (guide: string) => {
      updateActiveDeck((prev) => ({ ...prev, guide }));
    },
    [updateActiveDeck],
  );

  const updateMatchups = useCallback(
    (matchups: DeckMatchup[]) => {
      updateActiveDeck((prev) => ({ ...prev, matchups }));
    },
    [updateActiveDeck],
  );

  const updateMatches = useCallback(
    (matches: DeckMatchLog[]) => {
      updateActiveDeck((prev) => ({ ...prev, matches }));
    },
    [updateActiveDeck],
  );

  const closeEditor = useCallback(() => setDeck(null), []);

  const deleteDeck = useCallback((id: string) => {
    setSavedDecks(removeSavedDeck(id));
    setDeck((prev) => (prev?.id === id ? null : prev));
    if (user) void deleteCloudDeck(id);
  }, [user]);

  const togglePublic = useCallback(() => {
    updateActiveDeck((prev) => {
      const nextPublic = !prev.isPublic;
      return {
        ...prev,
        isPublic: nextPublic,
        visibility: nextPublic ? "public" : "unlisted",
      };
    });
  }, [updateActiveDeck]);

  const selectLegend = useCallback(
    (legend: CatalogCard) => {
      const matchingChamps = getMatchingChampionsForLegend(allCards, legend);
      const domains = legend.domains ?? [];
      const initialRunes: Partial<Record<RuneDomain, number>> = {};
      if (domains.length > 0) {
        const perDomain = Math.floor(RUNE_DECK_SIZE / domains.length);
        let remainder = RUNE_DECK_SIZE - perDomain * domains.length;
        for (const d of domains) {
          initialRunes[d] = perDomain + (remainder > 0 ? 1 : 0);
          if (remainder > 0) remainder -= 1;
        }
      }
      updateActiveDeck((prev) => ({
        ...prev,
        legend,
        chosenChampion: matchingChamps[0] ?? null,
        mainboard: prev.mainboard.filter((e) =>
          isCardLegalForMainOrSide(e.card, legend),
        ),
        sideboard: prev.sideboard.filter((e) =>
          isCardLegalForMainOrSide(e.card, legend),
        ),
        runes: initialRunes,
      }));
    },
    [allCards, updateActiveDeck],
  );

  const selectChampion = useCallback(
    (champion: CatalogCard) => {
      updateActiveDeck((prev) => ({ ...prev, chosenChampion: champion }));
    },
    [updateActiveDeck],
  );

  const addToZone = useCallback(
    (zone: "mainboard" | "sideboard", card: CatalogCard) => {
      updateActiveDeck((prev) => {
        if (!isCardLegalForMainOrSide(card, prev.legend)) return prev;
        if (getCombinedCardCount(prev, card.slug) >= getMaxCopies(card)) {
          return prev;
        }
        const list = prev[zone];
        const zoneTotal = list.reduce((s, e) => s + e.quantity, 0);
        if (zone === "sideboard" && zoneTotal >= MAX_SIDEBOARD_SIZE) return prev;
        const existing = list.find((e) => e.card.slug === card.slug);
        const nextList = existing
          ? list.map((e) =>
              e.card.slug === card.slug
                ? { ...e, quantity: e.quantity + 1 }
                : e,
            )
          : [...list, { card, quantity: 1 }];
        return { ...prev, [zone]: nextList };
      });
    },
    [updateActiveDeck],
  );

  const removeFromZone = useCallback(
    (zone: "mainboard" | "sideboard", slug: string) => {
      updateActiveDeck((prev) => ({
        ...prev,
        [zone]: prev[zone]
          .map((e) =>
            e.card.slug === slug ? { ...e, quantity: e.quantity - 1 } : e,
          )
          .filter((e) => e.quantity > 0),
      }));
    },
    [updateActiveDeck],
  );

  const toggleBattlefield = useCallback(
    (card: CatalogCard) => {
      updateActiveDeck((prev) => {
        const exists = prev.battlefields.some((b) => b.slug === card.slug);
        if (exists) {
          return {
            ...prev,
            battlefields: prev.battlefields.filter((b) => b.slug !== card.slug),
          };
        }
        if (prev.battlefields.length >= BATTLEFIELD_COUNT) return prev;
        return { ...prev, battlefields: [...prev.battlefields, card] };
      });
    },
    [updateActiveDeck],
  );

  const adjustRune = useCallback(
    (domain: RuneDomain, delta: number) => {
      updateActiveDeck((prev) => {
        const total = Object.values(prev.runes).reduce(
          (s, n) => s + (n ?? 0),
          0,
        );
        const next = Math.max(0, (prev.runes[domain] ?? 0) + delta);
        if (delta > 0 && total >= RUNE_DECK_SIZE) return prev;
        return { ...prev, runes: { ...prev.runes, [domain]: next } };
      });
    },
    [updateActiveDeck],
  );

  const setDeckName = useCallback(
    (name: string) => updateActiveDeck((prev) => ({ ...prev, name })),
    [updateActiveDeck],
  );

  const clearDeck = useCallback(() => {
    updateActiveDeck((prev) => ({
      ...createEmptyDeck(),
      id: prev.id,
      name: prev.name,
    }));
  }, [updateActiveDeck]);

  const importDeckText = useCallback(
    (text: string, fileName?: string): string[] => {
      let unmatchedList: string[] = [];
      updateActiveDeck((prev) => {
        const base = {
          ...prev,
          name: fileName ? fileName.replace(/\.txt$/i, "") : prev.name,
        };
        const { deck: imported, unmatched } = parseAndImportDeckText(
          text,
          allCards,
          base,
        );
        unmatchedList = unmatched;
        return imported;
      });
      return unmatchedList;
    },
    [allCards, updateActiveDeck],
  );

  const validation = useMemo(
    () => (deck ? validateDeck(deck) : null),
    [deck],
  );

  return {
    savedDecks,
    deck,
    validation,
    createNewDeck,
    openDeck,
    closeEditor,
    deleteDeck,
    setDeckName,
    selectLegend,
    selectChampion,
    addToZone,
    removeFromZone,
    toggleBattlefield,
    adjustRune,
    clearDeck,
    importDeckText,
    togglePublic,
    commitVersion,
    cycleVisibility,
    saveGuide,
    updateMatchups,
    updateMatches,
  };
}
