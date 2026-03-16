import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { TransactionList } from "@/components/transactions/transaction-list";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import type { TransactionWithRelations } from "@/types/queries";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Transactions" };

export default async function TransactionsPage() {
  const supabase = await createClient();

  const { data: transactions } = await supabase
    .from("transactions")
    .select("*, categories(name, color), accounts:account_id(name)")
    .order("date", { ascending: false })
    .limit(100) as { data: TransactionWithRelations[] | null };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {transactions?.length ?? 0} transactions
        </p>
        <Link href="/transactions/new">
          <Button>
            <Plus className="h-4 w-4" />
            Add Transaction
          </Button>
        </Link>
      </div>
      <TransactionList transactions={transactions ?? []} />
    </div>
  );
}
