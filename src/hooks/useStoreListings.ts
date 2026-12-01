import { useCallback, useEffect, useState } from "react";
import { fetchActiveListings } from "@/services/listings";
import type { StoreListing } from "@/types/store";

export function useStoreListings() {
  const [listings, setListings] = useState<StoreListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchActiveListings();
      setListings(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load listings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { listings, loading, error, refresh };
}
