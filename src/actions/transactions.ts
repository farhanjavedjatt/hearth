"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { transactionSchema } from "@/lib/validations";

export async function createTransaction(formData: FormData) {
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
    date: formData.get("date"),
    category_id: formData.get("category_id") || null,
    account_id: formData.get("account_id"),
    to_account_id: formData.get("to_account_id") || null,
    payment_method: formData.get("payment_method") || null,
    notes: formData.get("notes") || null,
    tags: formData.get("tags")
      ? String(formData.get("tags"))
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [],
  };

  const parsed = transactionSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  const { error } = await supabase.from("transactions").insert({
    household_id: profile.household_id,
    type: parsed.data.type,
    amount: parsed.data.amount,
    description: parsed.data.description,
    date: parsed.data.date,
    category_id: parsed.data.category_id ?? null,
    account_id: parsed.data.account_id,
    to_account_id: parsed.data.to_account_id ?? null,
    payment_method: parsed.data.payment_method ?? null,
    notes: parsed.data.notes ?? null,
    tags: parsed.data.tags,
    created_by: user.id,
  });

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  return { success: true };
}

export async function updateTransaction(id: string, formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const raw = {
    type: formData.get("type"),
    amount: formData.get("amount"),
    description: formData.get("description"),
    date: formData.get("date"),
    category_id: formData.get("category_id") || null,
    account_id: formData.get("account_id"),
    to_account_id: formData.get("to_account_id") || null,
    payment_method: formData.get("payment_method") || null,
    notes: formData.get("notes") || null,
    tags: formData.get("tags")
      ? String(formData.get("tags"))
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [],
  };

  const parsed = transactionSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  const { error } = await supabase
    .from("transactions")
    .update({
      type: parsed.data.type,
      amount: parsed.data.amount,
      description: parsed.data.description,
      date: parsed.data.date,
      category_id: parsed.data.category_id ?? null,
      account_id: parsed.data.account_id,
      to_account_id: parsed.data.to_account_id ?? null,
      payment_method: parsed.data.payment_method ?? null,
      notes: parsed.data.notes ?? null,
      tags: parsed.data.tags,
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  return { success: true };
}

export async function deleteTransaction(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase.from("transactions").delete().eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  return { success: true };
}
