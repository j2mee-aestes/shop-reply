import { createServiceClient } from "@/lib/db/supabase";
import type { User } from "@/types/domain";

export function currentPeriod() {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export async function getUsage(user: User) {
  const supabase = createServiceClient();
  const period = currentPeriod();
  const { data } = await supabase.from("usage_counters").select("*").eq("user_id", user.id).eq("period_yyyymm", period).maybeSingle();
  if (data) return data;
  const { data: inserted, error } = await supabase
    .from("usage_counters")
    .insert({
      user_id: user.id,
      period_yyyymm: period,
      generation_count: 0,
      limit_count: user.monthly_generation_limit
    })
    .select("*")
    .single();
  if (error) throw error;
  return inserted;
}

export async function incrementUsage(user: User) {
  const supabase = createServiceClient();
  const counter = await getUsage(user);
  const { data, error } = await supabase
    .from("usage_counters")
    .update({ generation_count: counter.generation_count + 1, updated_at: new Date().toISOString() })
    .eq("id", counter.id)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}
