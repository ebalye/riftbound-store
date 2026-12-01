export type CardCondition =
  | "Near Mint"
  | "Lightly Played"
  | "Moderately Played"
  | "Heavily Played";

export type CardFinish = "Non-Foil" | "Foil" | "Overnumbered" | "Signed";

export interface StoreListing {
  id: string;
  card_id: string;
  card_slug: string;
  card_name: string;
  public_code: string | null;
  set_id: string | null;
  domains: string[];
  energy: number | null;
  might: number | null;
  rarity: string | null;
  image_url: string | null;
  condition: CardCondition;
  finish: CardFinish;
  price_php: number;
  compare_at_price_php: number | null;
  stock_quantity: number;
  is_active: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  listingId: string;
  cardSlug: string;
  cardName: string;
  publicCode: string | null;
  imageUrl: string | null;
  condition: string;
  finish: string;
  unitPricePhp: number;
  stockQuantity: number;
  quantity: number;
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  phone: string;
}

export type DeliveryMethod =
  | "standard_shipping"
  | "same_day_rider"
  | "local_pickup";

export type PaymentMethod = "xendit" | "bank_transfer";

export interface MeetupLocation {
  id: string;
  name: string;
  address: string;
  schedule_notes: string | null;
  fee_php: number;
  is_active: boolean;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  listing_id: string | null;
  card_slug: string;
  card_name: string;
  public_code: string | null;
  image_url: string | null;
  condition: string;
  finish: string;
  quantity: number;
  unit_price_php: number;
  line_total_php: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_email: string;
  customer_phone: string | null;
  marketing_opt_in: boolean;
  delivery_method: DeliveryMethod;
  shipping_address: ShippingAddress;
  billing_address: ShippingAddress;
  subtotal_php: number;
  shipping_fee_php: number;
  total_php: number;
  payment_method: PaymentMethod;
  payment_status: "pending" | "awaiting_payment" | "paid" | "expired" | "refunded";
  payment_proof_url: string | null;
  bank_reference: string | null;
  fulfillment_status:
    | "unfulfilled"
    | "packing"
    | "ready_for_shipping"
    | "shipped"
    | "completed"
    | "cancelled";
  xendit_invoice_id: string | null;
  xendit_invoice_url: string | null;
  payment_channel: string | null;
  paid_at: string | null;
  courier: string;
  tracking_number: string | null;
  confirmed_email_sent_at: string | null;
  confirmed_email_id: string | null;
  shipped_email_sent_at: string | null;
  shipped_email_id: string | null;
  last_email_error: string | null;
  customer_note: string | null;
  meetup_location_name?: string | null;
  stock_restored: boolean;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}
