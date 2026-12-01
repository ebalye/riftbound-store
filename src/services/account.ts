import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import type { Order } from "@/types/store";

export async function fetchMyOrders(email: string): Promise<Order[]> {
  if (!isSupabaseConfigured || !email) return [];
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .ilike("customer_email", email)
    .order("created_at", { ascending: false });
  if (error) return [];
  return (data ?? []) as Order[];
}
