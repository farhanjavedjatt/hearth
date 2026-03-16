import { createClient } from "@/lib/supabase/server";

export async function getCycleDay(): Promise<number> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("households")
    .select("cycle_start_day")
    .limit(1)
    .single();
  return data?.cycle_start_day ?? 1;
}
