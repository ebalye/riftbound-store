import type { DeliveryMethod, MeetupLocation } from "@/types/store";
import { formatPhp } from "@/lib/format";

interface CheckoutShippingMethodsProps {
  value: DeliveryMethod;
  onChange: (method: DeliveryMethod) => void;
  meetupLocations: MeetupLocation[];
  selectedMeetupId: string;
  onSelectMeetup: (id: string) => void;
}

const METHODS: Array<{
  id: DeliveryMethod;
  title: string;
  subtitle: string;
  fee: number;
}> = [
  {
    id: "standard_shipping",
    title: "Standard Nationwide Courier (J&T / LBC)",
    subtitle: "2–5 business days with protective toploader packaging",
    fee: 120,
  },
  {
    id: "same_day_rider",
    title: "Metro Manila Same-Day Rider (Grab / Lalamove)",
    subtitle: "Buyer books rider once order is packed and ready",
    fee: 0,
  },
  {
    id: "local_pickup",
    title: "Local Meetup / Pickup",
    subtitle: "Select a meetup location below",
    fee: 0,
  },
];

export function CheckoutShippingMethods({
  value,
  onChange,
  meetupLocations,
  selectedMeetupId,
  onSelectMeetup,
}: CheckoutShippingMethodsProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113]">
      {METHODS.map((method, idx) => {
        const selected = value === method.id;
        return (
          <div
            key={method.id}
            className={idx > 0 ? "border-t border-zinc-800" : ""}
          >
            <label
              className={`flex cursor-pointer items-start justify-between gap-3 p-4 transition ${
                selected ? "bg-zinc-900/90" : "hover:bg-zinc-900/40"
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  name="deliveryMethod"
                  checked={selected}
                  onChange={() => onChange(method.id)}
                  className="mt-1 h-4 w-4 accent-white"
                />
                <div>
                  <p className="text-sm font-medium text-white">
                    {method.title}
                  </p>
                  <p className="text-xs text-zinc-400">{method.subtitle}</p>
                </div>
              </div>
              <span className="font-mono text-sm font-semibold text-white">
                {method.fee > 0 ? formatPhp(method.fee) : "Free"}
              </span>
            </label>

            {method.id === "local_pickup" && selected && (
              <div className="space-y-2 border-t border-zinc-800 bg-zinc-950 p-3.5">
                {meetupLocations.length === 0 ? (
                  <p className="text-xs text-zinc-400">
                    No preset meetup spots yet — coordinate pickup details in your order note.
                  </p>
                ) : (
                  meetupLocations.map((loc) => (
                    <label
                      key={loc.id}
                      className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3 transition ${
                        selectedMeetupId === loc.id
                          ? "border-white bg-zinc-900"
                          : "border-zinc-800 bg-[#111113] hover:border-zinc-600"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="radio"
                          name="meetupLocation"
                          checked={selectedMeetupId === loc.id}
                          onChange={() => onSelectMeetup(loc.id)}
                          className="mt-0.5 h-3.5 w-3.5 accent-white"
                        />
                        <div>
                          <p className="text-xs font-semibold text-white">
                            {loc.name}
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            {loc.address}
                            {loc.schedule_notes ? ` · ${loc.schedule_notes}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-white">
                        {Number(loc.fee_php) > 0
                          ? formatPhp(Number(loc.fee_php))
                          : "Free"}
                      </span>
                    </label>
                  ))
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
