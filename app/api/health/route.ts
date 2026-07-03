import { ok } from "@/lib/http";
import { createServiceClient } from "@/lib/db/supabase";

export async function GET() {
  const supabase = createServiceClient();
  const { error } = await supabase.from("users").select("id").limit(1);
  return ok({ status: error ? "supabase_error" : "ok", app: "reply-assistant", supabase: !error, message: error?.message });
}
