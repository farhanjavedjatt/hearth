import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TransactionForm } from "@/components/transactions/transaction-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Edit Transaction" };

export default async function EditTransactionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [txRes, accountsRes, categoriesRes] = await Promise.all([
    supabase.from("transactions").select("*").eq("id", id).single(),
    supabase
      .from("accounts")
      .select("*")
      .eq("is_active", true)
      .order("sort_order"),
    supabase.from("categories").select("*").order("sort_order"),
  ]);

  if (!txRes.data) notFound();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">
          Edit this transaction
        </p>
      </div>
      <TransactionForm
        accounts={accountsRes.data ?? []}
        categories={categoriesRes.data ?? []}
        transaction={txRes.data}
      />
    </div>
  );
}
