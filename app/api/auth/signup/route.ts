import { setSession } from "@/lib/auth";
import { createServiceClient } from "@/lib/db/supabase";
import { fail, ok } from "@/lib/http";
import { signupSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = signupSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("VALIDATION_ERROR", "이메일과 8자 이상 비밀번호를 입력해주세요.");

  const email = parsed.data.email.toLowerCase();
  const supabase = createServiceClient();
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password: parsed.data.password,
    email_confirm: true
  });
  if (authError || !authData.user) return fail("SIGNUP_FAILED", authError?.message || "회원가입에 실패했습니다.", 400);

  const { data: user, error } = await supabase
    .from("users")
    .upsert({
      id: authData.user.id,
      email,
      plan: "free",
      monthly_generation_limit: 20,
      is_admin: false
    })
    .select("*")
    .single();
  if (error) return fail("PROFILE_CREATE_FAILED", error.message, 500);

  await setSession(user.id);
  return ok({ user: { id: user.id, email: user.email, plan: user.plan } });
}
