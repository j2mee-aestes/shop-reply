import { getCurrentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/http";
import { getUsage } from "@/lib/usage";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("UNAUTHORIZED", "로그인이 필요합니다.", 401);
  const usage = await getUsage(user);
  return ok({ plan: user.plan, used: usage.generation_count, limit: usage.limit_count });
}
