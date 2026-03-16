import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { AccountActions } from "@/components/accounts/account-actions";
import { AccountCard } from "@/components/accounts/account-card";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Accounts" };

export default async function AccountsPage() {
  const supabase = await createClient();
  const { data: accounts } = await supabase
    .from("accounts")
    .select("*")
    .order("sort_order");

  const totalBalance = (accounts ?? []).reduce(
    (sum, a) => sum + Number(a.balance),
    0,
  );
  const netWorth = (accounts ?? [])
    .filter((a) => a.is_active)
    .reduce((sum, a) => sum + Number(a.balance), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Total Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="font-figures text-3xl font-semibold">
              {formatCurrency(totalBalance)}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Net Worth (Active)</CardTitle>
          </CardHeader>
          <CardContent>
            <span
              className={`font-figures text-3xl font-semibold ${netWorth >= 0 ? "text-success" : "text-destructive"}`}
            >
              {formatCurrency(netWorth)}
            </span>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Your Accounts</h2>
        <AccountActions />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(accounts ?? []).map((account) => (
          <AccountCard key={account.id} account={account} />
        ))}
        {(accounts ?? []).length === 0 && (
          <Card className="col-span-full">
            <CardContent className="p-8 text-center text-muted-foreground">
              No accounts yet. Click &ldquo;Add Account&rdquo; to get started.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
