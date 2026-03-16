"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { budgetSchema, savingsGoalSchema } from "@/lib/validations";

export async function upsertBudget(formData: FormData) {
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

  const raw = {
    category_id: formData.get("category_id"),
    amount: formData.get("amount"),
    month: formData.get("month"),
  };

  const parsed = budgetSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  const { error } = await supabase.from("budgets").upsert(
    {
      household_id: profile.household_id,
      category_id: parsed.data.category_id,
      amount: parsed.data.amount,
      month: parsed.data.month,
    },
    { onConflict: "household_id,category_id,month" },
  );

  if (error) return { error: error.message };

  revalidatePath("/budgets");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteBudget(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("budgets").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/budgets");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function createSavingsGoal(formData: FormData) {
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

  const raw = {
    name: formData.get("name"),
    target_amount: formData.get("target_amount"),
    current_amount: formData.get("current_amount") || 0,
    target_date: formData.get("target_date") || null,
    icon: formData.get("icon") || "piggy-bank",
    color: formData.get("color") || "#C5962A",
  };

  const parsed = savingsGoalSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  const { error } = await supabase.from("savings_goals").insert({
    household_id: profile.household_id,
    name: parsed.data.name,
    target_amount: parsed.data.target_amount,
    current_amount: parsed.data.current_amount,
    target_date: parsed.data.target_date ?? null,
    icon: parsed.data.icon,
    color: parsed.data.color,
  });

  if (error) return { error: error.message };

  revalidatePath("/budgets");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateSavingsGoalAmount(id: string, amount: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("savings_goals")
    .update({ current_amount: amount })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/budgets");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteSavingsGoal(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("savings_goals").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/budgets");
  revalidatePath("/dashboard");
  return { success: true };
}
