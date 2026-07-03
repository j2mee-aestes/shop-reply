import { getCurrentUser } from "@/lib/auth";
import { createServiceClient } from "@/lib/db/supabase";
import { fail, ok } from "@/lib/http";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("UNAUTHORIZED", "로그인이 필요합니다.", 401);

  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit") || 20), 50);
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("reply_generations")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return fail("REPLIES_LOAD_FAILED", error.message, 500);
  return ok({ replies: data || [] });
}
