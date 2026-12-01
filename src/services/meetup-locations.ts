import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import type { MeetupLocation } from "@/types/store";

export interface MeetupLocationInput {
  name: string;
  address: string;
  scheduleNotes?: string;
  feePhp: number;
}

export async function fetchActiveMeetupLocations(): Promise<MeetupLocation[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from("meetup_locations")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: true });
  if (error) return [];
  return (data ?? []) as MeetupLocation[];
}

export async function fetchAllMeetupLocationsAdmin(): Promise<MeetupLocation[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from("meetup_locations")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as MeetupLocation[];
}

export async function createMeetupLocation(
  input: MeetupLocationInput,
): Promise<MeetupLocation> {
  const { data, error } = await supabase
    .from("meetup_locations")
    .insert({
      name: input.name.trim(),
      address: input.address.trim(),
      schedule_notes: input.scheduleNotes?.trim() || null,
      fee_php: input.feePhp,
      is_active: true,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as MeetupLocation;
}

export async function updateMeetupLocation(
  id: string,
  patch: Partial<
    Pick<MeetupLocation, "name" | "address" | "schedule_notes" | "fee_php" | "is_active">
  >,
): Promise<void> {
  const { error } = await supabase
    .from("meetup_locations")
    .update(patch)
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteMeetupLocation(id: string): Promise<void> {
  const { error } = await supabase
    .from("meetup_locations")
    .delete()
    .eq("id", id);
  if (error) throw new Error(error.message);
}
