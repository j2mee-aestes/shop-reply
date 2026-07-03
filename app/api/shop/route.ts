import { getCurrentUser } from "@/lib/auth";
import { createServiceClient } from "@/lib/db/supabase";
import { fail, ok } from "@/lib/http";
import { shopSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("UNAUTHORIZED", "로그인이 필요합니다.", 401);

  const supabase = createServiceClient();
  const { data: shop, error } = await supabase.from("shops").select("*").eq("user_id", user.id).maybeSingle();
  if (error) return fail("SHOP_LOAD_FAILED", error.message, 500);
  if (!shop) return ok({ shop: null, services: [], booking_rule: null, schedule_slots: [] });

  const [{ data: services }, { data: booking_rule }, { data: schedule_slots }] = await Promise.all([
    supabase.from("services").select("*").eq("shop_id", shop.id).order("sort_order"),
    supabase.from("booking_rules").select("*").eq("shop_id", shop.id).maybeSingle(),
    supabase.from("schedule_slots").select("*").eq("shop_id", shop.id).order("date").order("time")
  ]);

  return ok({ shop, services: services || [], booking_rule, schedule_slots: schedule_slots || [] });
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("UNAUTHORIZED", "로그인이 필요합니다.", 401);

  const parsed = shopSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("VALIDATION_ERROR", "업장 정보, 플랜, 예약 규칙 입력값을 확인해주세요.");

  const supabase = createServiceClient();
  const { data: existing } = await supabase.from("shops").select("id").eq("user_id", user.id).maybeSingle();
  const { data: shop, error: shopError } = await supabase
    .from("shops")
    .upsert({
      id: existing?.id,
      user_id: user.id,
      ...parsed.data.shop,
      updated_at: new Date().toISOString()
    })
    .select("*")
    .single();
  if (shopError) return fail("SHOP_SAVE_FAILED", shopError.message, 500);

  await supabase.from("services").delete().eq("shop_id", shop.id);
  if (parsed.data.services.length) {
    const { error } = await supabase.from("services").insert(
      parsed.data.services.map((service, index) => ({
        shop_id: shop.id,
        ...service,
        sort_order: index
      }))
    );
    if (error) return fail("SERVICES_SAVE_FAILED", error.message, 500);
  }

  const { error: ruleError } = await supabase
    .from("booking_rules")
    .upsert(
      {
        shop_id: shop.id,
        ...parsed.data.booking_rule,
        updated_at: new Date().toISOString()
      },
      { onConflict: "shop_id" }
    );
  if (ruleError) return fail("RULE_SAVE_FAILED", ruleError.message, 500);

  await supabase.from("schedule_slots").delete().eq("shop_id", shop.id);
  if (parsed.data.schedule_slots.length) {
    const { error } = await supabase.from("schedule_slots").insert(
      parsed.data.schedule_slots.map((slot) => ({
        shop_id: shop.id,
        ...slot
      }))
    );
    if (error) return fail("SCHEDULE_SAVE_FAILED", error.message, 500);
  }

  return ok({ saved: true, shop_id: shop.id });
}
