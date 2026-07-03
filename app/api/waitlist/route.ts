import { createServiceClient } from "@/lib/db/supabase";
import { fail, ok } from "@/lib/http";
import { waitlistSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = waitlistSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("VALIDATION_ERROR", "올바른 이메일을 입력해주세요.");

  const supabase = createServiceClient();
  const { error } = await supabase.from("waitlist").insert({
    email: parsed.data.email.toLowerCase(),
    business_type: parsed.data.business_type,
    message: parsed.data.message
  });
  if (error) return fail("WAITLIST_SAVE_FAILED", error.message, 500);
  return ok({ saved: true });
}
