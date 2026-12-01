import { useEffect, useState } from "react";
import { fetchOpenRiftCatalog } from "@/services/openrift";
import type { CatalogCard } from "@/types/catalog";

export function useCatalog() {
  const [cards, setCards] = useState<CatalogCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchOpenRiftCatalog()
      .then((data) => {
        if (active) {
          setCards(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load catalog");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return { cards, loading, error };
}
