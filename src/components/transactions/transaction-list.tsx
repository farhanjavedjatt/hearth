"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { deleteTransaction } from "@/actions/transactions";
import { Pencil, Trash2, Loader2 } from "lucide-react";
import type { TransactionWithRelations } from "@/types/queries";

type Transaction = TransactionWithRelations;

export function TransactionList({
  transactions,
}: {
  transactions: Transaction[];
}) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string) {
    if (!confirm("Delete this transaction?")) return;
    setDeletingId(id);
    startTransition(async () => {
      await deleteTransaction(id);
      setDeletingId(null);
      router.refresh();
    });
  }

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <span className="text-2xl">📊</span>
        </div>
        <p className="text-lg font-medium text-foreground">
          No transactions yet
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Add your first transaction to get started
        </p>
      </div>
    );
  }

  const grouped = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    const key = format(new Date(tx.date), "MMMM d, yyyy");
    const group = grouped.get(key) ?? [];
    group.push(tx);
    grouped.set(key, group);
  }

  return (
    <div className="space-y-6">
      {Array.from(grouped.entries()).map(([dateLabel, txs]) => (
        <div key={dateLabel}>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            {dateLabel}
          </h3>
          <div className="bg-card rounded-[var(--radius-lg)] shadow-[var(--shadow)] divide-y divide-border">
            {txs.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between px-4 py-3.5 hover:bg-muted/30 transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex items-center justify-center w-10 h-10 rounded-full shrink-0"
                    style={{
                      backgroundColor: `${tx.categories?.color ?? "#6B6B6F"}18`,
                    }}
                  >
                    <span
                      className="text-xs font-bold"
                      style={{ color: tx.categories?.color ?? "#6B6B6F" }}
                    >
                      {tx.categories?.name?.charAt(0) ?? "?"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {tx.description}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {tx.categories && (
                        <span className="text-xs text-muted-foreground">
                          {tx.categories.name}
                        </span>
                      )}
                      {tx.accounts && (
                        <>
                          <span className="text-xs text-muted-foreground">
                            &middot;
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {tx.accounts.name}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 ml-4">
                  <Badge variant={tx.type as "income" | "expense" | "transfer"}>{tx.type}</Badge>
                  <span
                    className={`font-figures text-sm font-semibold min-w-[80px] text-right ${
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
                  <Link href={`/transactions/${tx.id}/edit`}>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(tx.id)}
                    disabled={isPending && deletingId === tx.id}
                  >
                    {isPending && deletingId === tx.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
