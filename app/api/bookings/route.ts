import { createServiceClient } from "@/lib/db/supabase";
import { fail, ok } from "@/lib/http";
import { bookingRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = bookingRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("VALIDATION_ERROR", "예약자 이름과 연락처를 입력해주세요.");

  const supabase = createServiceClient();
  const { data: slot } = await supabase
    .from("schedule_slots")
    .select("*")
    .eq("id", parsed.data.schedule_slot_id)
    .eq("shop_id", parsed.data.shop_id)
    .maybeSingle();
  if (!slot) return fail("SLOT_NOT_FOUND", "선택한 예약 시간이 없습니다.", 404);
  if (slot.status !== "available") return fail("SLOT_UNAVAILABLE", "선택한 시간은 예약할 수 없습니다.", 409);

  const { data: booking, error } = await supabase
    .from("booking_requests")
    .insert({
      shop_id: parsed.data.shop_id,
      schedule_slot_id: parsed.data.schedule_slot_id,
      customer_name: parsed.data.customer_name,
      customer_contact: parsed.data.customer_contact,
      requested_plan: parsed.data.requested_plan,
      deposit_method: parsed.data.deposit_method,
      status: "pending"
    })
    .select("*")
    .single();
  if (error) return fail("BOOKING_SAVE_FAILED", error.message, 500);

  await supabase.from("schedule_slots").update({ status: "booked", updated_at: new Date().toISOString() }).eq("id", slot.id);
  return ok({ booking });
}
