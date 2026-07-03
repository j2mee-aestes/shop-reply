import { getCurrentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("UNAUTHORIZED", "로그인이 필요합니다.", 401);
  return ok({ user: { id: user.id, email: user.email, plan: user.plan } });
}
