"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { recurringTransactionSchema } from "@/lib/validations";

function advanceDate(dateStr: string, frequency: string): string {
  const date = new Date(dateStr + "T00:00:00");
  switch (frequency) {
    case "daily":
      date.setDate(date.getDate() + 1);
      break;
    case "weekly":
      date.setDate(date.getDate() + 7);
      break;
    case "biweekly":
      date.setDate(date.getDate() + 14);
      break;
    case "monthly":
      date.setMonth(date.getMonth() + 1);
      break;
    case "quarterly":
      date.setMonth(date.getMonth() + 3);
      break;
    case "yearly":
      date.setFullYear(date.getFullYear() + 1);
      break;
  }
  return date.toISOString().slice(0, 10);
}

export async function createRecurringTransaction(formData: FormData) {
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
    type: formData.get("type"),
    amount: formData.get("amount"),
    description: formData.get("description"),
    category_id: formData.get("category_id") || null,
    account_id: formData.get("account_id"),
    to_account_id: formData.get("to_account_id") || null,
    frequency: formData.get("frequency"),
    next_date: formData.get("next_date"),
    end_date: formData.get("end_date") || null,
  };

  const parsed = recurringTransactionSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  const { error } = await supabase.from("recurring_transactions").insert({
    household_id: profile.household_id,
    type: parsed.data.type,
    amount: parsed.data.amount,
    description: parsed.data.description,
    category_id: parsed.data.category_id ?? null,
    account_id: parsed.data.account_id,
    to_account_id: parsed.data.to_account_id ?? null,
    frequency: parsed.data.frequency,
    next_date: parsed.data.next_date,
    end_date: parsed.data.end_date ?? null,
  });

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  return { success: true };
}

export async function markBillPaid(id: string) {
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

  const { data: recurring } = await supabase
    .from("recurring_transactions")
    .select("*")
    .eq("id", id)
    .single();
  if (!recurring) return { error: "Bill not found" };

  const { error: txError } = await supabase.from("transactions").insert({
    household_id: profile.household_id,
    type: recurring.type,
    amount: recurring.amount,
    description: recurring.description,
    date: recurring.next_date,
    category_id: recurring.category_id,
    account_id: recurring.account_id,
    to_account_id: recurring.to_account_id,
    is_recurring: true,
    recurring_id: recurring.id,
    created_by: user.id,
  });

  if (txError) return { error: txError.message };

  const nextDate = advanceDate(recurring.next_date, recurring.frequency);
  const isStillActive = !recurring.end_date || nextDate <= recurring.end_date;

  const { error: updateError } = await supabase
    .from("recurring_transactions")
    .update({
      next_date: nextDate,
      is_active: isStillActive,
    })
    .eq("id", id);

  if (updateError) return { error: updateError.message };

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  return { success: true };
}

export async function deleteRecurringTransaction(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("recurring_transactions")
    .delete()
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  return { success: true };
}
