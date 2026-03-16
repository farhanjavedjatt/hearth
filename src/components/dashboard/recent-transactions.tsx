import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { ArrowRight } from "lucide-react";
import type { TransactionWithRelations } from "@/types/queries";

type Transaction = TransactionWithRelations;

export function RecentTransactions({
  transactions,
}: {
  transactions: Transaction[];
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Recent Transactions</CardTitle>
          <Link
            href="/transactions"
            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            View all
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between py-2.5 border-b border-border last:border-0"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="flex items-center justify-center w-9 h-9 rounded-full shrink-0"
                  style={{
                    backgroundColor: `${tx.categories?.color ?? "var(--color-stone-400)"}18`,
                  }}
                >
                  <span className="text-xs font-semibold" style={{ color: tx.categories?.color }}>
                    {tx.categories?.name?.charAt(0) ?? "?"}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {tx.description}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(tx.date), "MMM d")}
                    {tx.categories && (
                      <> &middot; {tx.categories.name}</>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-3">
                <Badge variant={tx.type as "income" | "expense" | "transfer"} className="hidden sm:inline-flex">{tx.type}</Badge>
                <span
                  className={`font-figures text-sm font-semibold ${
                    tx.type === "income"
                      ? "text-success"
                      : tx.type === "expense"
                        ? "text-destructive"
                        : "text-foreground"
                  }`}
                >
                  {tx.type === "income" ? "+" : "-"}
                  {formatCurrency(tx.amount)}
                </span>
              </div>
            </div>
          ))}
          {transactions.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No transactions yet
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
