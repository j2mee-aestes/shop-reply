import { createServiceClient } from "@/lib/db/supabase";
import { ok } from "@/lib/http";

export async function GET() {
  const supabase = createServiceClient();
  const { data: shop } = await supabase.from("shops").select("*").order("updated_at", { ascending: false }).limit(1).maybeSingle();
  if (!shop) return ok({ shop: null, services: [], booking_rule: null, schedule_slots: [] });

  const [{ data: services }, { data: booking_rule }, { data: schedule_slots }] = await Promise.all([
    supabase.from("services").select("*").eq("shop_id", shop.id).order("sort_order"),
    supabase.from("booking_rules").select("*").eq("shop_id", shop.id).maybeSingle(),
    supabase.from("schedule_slots").select("*").eq("shop_id", shop.id).order("date").order("time")
  ]);

  return ok({ shop, services: services || [], booking_rule, schedule_slots: schedule_slots || [] });
}
