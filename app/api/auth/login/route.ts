import { setSession } from "@/lib/auth";
import { createAnonClient, createServiceClient } from "@/lib/db/supabase";
import { fail, ok } from "@/lib/http";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("VALIDATION_ERROR", "이메일과 비밀번호를 확인해주세요.");

  const anon = createAnonClient();
  const { data: authData, error: authError } = await anon.auth.signInWithPassword({
    email: parsed.data.email.toLowerCase(),
    password: parsed.data.password
  });
  if (authError || !authData.user) return fail("INVALID_CREDENTIALS", "이메일 또는 비밀번호가 올바르지 않습니다.", 401);

  const supabase = createServiceClient();
  const { data: user, error } = await supabase.from("users").select("*").eq("id", authData.user.id).single();
  if (error || !user) return fail("PROFILE_NOT_FOUND", "사용자 프로필을 찾을 수 없습니다.", 404);

  await setSession(user.id);
  return ok({ user: { id: user.id, email: user.email, plan: user.plan } });
}
