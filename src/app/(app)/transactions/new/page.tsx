import { createClient } from "@/lib/supabase/server";
import { TransactionForm } from "@/components/transactions/transaction-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "New Transaction" };

export default async function NewTransactionPage() {
  const supabase = await createClient();

  const [accountsRes, categoriesRes] = await Promise.all([
    supabase
      .from("accounts")
      .select("*")
      .eq("is_active", true)
      .order("sort_order"),
    supabase.from("categories").select("*").order("sort_order"),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">
          Record a new income, expense, or transfer
        </p>
      </div>
      <TransactionForm
        accounts={accountsRes.data ?? []}
        categories={categoriesRes.data ?? []}
      />
    </div>
  );
}
