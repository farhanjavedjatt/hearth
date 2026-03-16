"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateCycleStartDay(day: number) {
  if (day < 1 || day > 28 || !Number.isInteger(day)) {
    return { error: "Day must be a whole number between 1 and 28" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("household_id")
    .eq("id", user.id)
    .single();
  if (!profile) return { error: "Profile not found" };

  const { error } = await supabase
    .from("households")
    .update({ cycle_start_day: day })
    .eq("id", profile.household_id);

  if (error) return { error: error.message };

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/budgets");
  revalidatePath("/analytics");
  return { success: true };
}
