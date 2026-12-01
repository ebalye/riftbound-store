import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { InventoryRow } from "@/components/dashboard/InventoryRow";
import { AddCardModal } from "@/components/dashboard/AddCardModal";
import { MeetupLocationsSection } from "@/components/dashboard/MeetupLocationsSection";
import { fetchAllListingsAdmin } from "@/services/listings";
import type { StoreListing } from "@/types/store";

export function DashboardInventoryPage() {
  const [listings, setListings] = useState<StoreListing[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const loadListings = useCallback(() => {
    void fetchAllListingsAdmin().then(setListings);
  }, []);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Card Inventory</h1>
            <p className="text-xs text-zinc-400">
              Manage cards listed on your storefront.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200"
          >
            <Plus className="h-4 w-4" />
            Add Cards to Store
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#111113] p-4">
          <table className="w-full text-left">
            <thead className="text-xs text-zinc-400">
              <tr>
                <th className="pb-3">Card</th>
                <th className="pb-3">Price (PHP)</th>
                <th className="pb-3">Stock</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((listing) => (
                <InventoryRow
                  key={listing.id}
                  listing={listing}
                  onChanged={loadListings}
                />
              ))}
            </tbody>
          </table>
        </div>

        <MeetupLocationsSection />
      </div>

      <AddCardModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={loadListings}
      />
    </DashboardLayout>
  );
}
