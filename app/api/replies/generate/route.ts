import { getCurrentUser } from "@/lib/auth";
import { generateReply } from "@/lib/ai/provider";
import { createServiceClient } from "@/lib/db/supabase";
import { fail, ok } from "@/lib/http";
import { getUsage, incrementUsage } from "@/lib/usage";
import { generateSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("UNAUTHORIZED", "로그인이 필요합니다.", 401);

  const parsed = generateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("VALIDATION_ERROR", "고객 문의를 2자 이상 입력해주세요.");

  const usage = await getUsage(user);
  if (usage.generation_count >= usage.limit_count) {
    return fail("USAGE_LIMIT_EXCEEDED", "무료 생성 횟수 20회를 모두 사용했습니다. 베타 유료 플랜 신청을 남겨주세요.", 402);
  }

  const supabase = createServiceClient();
  const { data: shop } = await supabase.from("shops").select("*").eq("user_id", user.id).maybeSingle();
  if (!shop) return fail("SHOP_REQUIRED", "먼저 업장 설정을 저장해주세요.", 400);

  const [{ data: services }, { data: bookingRule }] = await Promise.all([
    supabase.from("services").select("*").eq("shop_id", shop.id).order("sort_order"),
    supabase.from("booking_rules").select("*").eq("shop_id", shop.id).maybeSingle()
  ]);

  try {
    const result = await generateReply({
      shop,
      services: services || [],
      bookingRule,
      customerMessage: parsed.data.customer_message,
      tone: parsed.data.tone,
      extraNote: parsed.data.extra_note
    });

    const { data: reply, error } = await supabase
      .from("reply_generations")
      .insert({
        user_id: user.id,
        shop_id: shop.id,
        customer_message: parsed.data.customer_message,
        extra_note: parsed.data.extra_note,
        tone: parsed.data.tone,
        detected_intent: result.intent,
        generated_reply: result.reply,
        model_name: result.model,
        token_usage: result.tokenUsage,
        status: "success"
      })
      .select("*")
      .single();
    if (error) return fail("REPLY_SAVE_FAILED", error.message, 500);

    const nextUsage = await incrementUsage(user);
    return ok({
      reply_id: reply.id,
      detected_intent: reply.detected_intent,
      generated_reply: reply.generated_reply,
      usage: { used: nextUsage.generation_count, limit: nextUsage.limit_count }
    });
  } catch {
    return fail("AI_PROVIDER_FAILED", "답변 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.", 502);
  }
}
