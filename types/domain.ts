export type Plan = "free" | "starter" | "pro";

export type User = {
  id: string;
  email: string;
  plan: Plan;
  monthly_generation_limit: number;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
};

export type Shop = {
  id: string;
  user_id: string;
  name: string;
  business_type: string;
  address_note: string;
  hours_note: string;
  closed_days_note: string;
  parking_note: string;
  default_tone: string;
  shop_image_url: string;
  brand_logo_url: string;
  kakao_pay_url: string;
  naver_pay_url: string;
  toss_pay_url: string;
  bank_account: string;
  created_at: string;
  updated_at: string;
};

export type Service = {
  id: string;
  shop_id: string;
  name: string;
  price_text: string;
  duration_text: string;
  description: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type BookingRule = {
  id: string;
  shop_id: string;
  deposit_policy: string;
  cancellation_policy: string;
  change_policy: string;
  no_show_policy: string;
  same_day_policy: string;
  late_policy: string;
  custom_rules: string[];
  created_at: string;
  updated_at: string;
};

export type ScheduleSlot = {
  id: string;
  shop_id: string;
  date: string;
  time: string;
  status: "available" | "booked" | "closed";
  note: string;
  created_at: string;
  updated_at: string;
};

export type BookingRequest = {
  id: string;
  shop_id: string;
  schedule_slot_id: string;
  customer_name: string;
  customer_contact: string;
  requested_plan: string;
  deposit_method: string;
  status: "pending" | "confirmed" | "cancelled";
  created_at: string;
  updated_at: string;
};

export type ReplyGeneration = {
  id: string;
  user_id: string;
  shop_id: string;
  customer_message: string;
  extra_note: string;
  tone: string;
  detected_intent: string;
  generated_reply: string;
  model_name: string;
  token_usage: number;
  status: "success" | "failed";
  created_at: string;
  updated_at: string;
};

export type UsageCounter = {
  id: string;
  user_id: string;
  period_yyyymm: string;
  generation_count: number;
  limit_count: number;
  created_at: string;
  updated_at: string;
};

export type Waitlist = {
  id: string;
  email: string;
  business_type: string;
  message: string;
  created_at: string;
  updated_at: string;
};

export type DatabaseShape = {
  users: User[];
  shops: Shop[];
  services: Service[];
  booking_rules: BookingRule[];
  schedule_slots: ScheduleSlot[];
  booking_requests: BookingRequest[];
  reply_generations: ReplyGeneration[];
  usage_counters: UsageCounter[];
  waitlist: Waitlist[];
};
