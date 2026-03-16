"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { upsertBudget, deleteBudget } from "@/actions/budgets";
import { formatCurrency } from "@/lib/utils";
import { Pencil, Trash2, Loader2 } from "lucide-react";

interface BudgetCardProps {
  budget: {
    id: string;
    category_id: string;
    categoryName: string;
    categoryColor: string;
    budgeted: number;
    spent: number;
  };
  month: string;
}

export function BudgetCard({ budget, month }: BudgetCardProps) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const percent = budget.budgeted > 0 ? (budget.spent / budget.budgeted) * 100 : 0;
  const remaining = budget.budgeted - budget.spent;

  function handleEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("category_id", budget.category_id);
    fd.set("month", month);

    startTransition(async () => {
      const result = await upsertBudget(fd);
      if (result.error) {
        setError(result.error);
      } else {
        setEditOpen(false);
        router.refresh();
      }
    });
  }

  function handleDelete() {
    if (!confirm(`Remove the budget for "${budget.categoryName}"?`)) return;
    startTransition(async () => {
      const result = await deleteBudget(budget.id);
      if (result.error) alert(result.error);
      else router.refresh();
    });
  }

  return (
    <>
      <Card className="group">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">{budget.categoryName}</span>
            <div className="flex items-center gap-1">
              <span className="font-figures text-xs text-muted-foreground">
                {formatCurrency(budget.spent)} / {formatCurrency(budget.budgeted)}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                className="sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className="sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                onClick={handleDelete}
                disabled={isPending}
              >
                {isPending ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Trash2 className="h-3 w-3" />
                )}
              </Button>
            </div>
          </div>
          <Progress
            value={budget.spent}
            max={budget.budgeted}
            indicatorColor={
              percent > 100 ? "var(--color-coral-400)" : budget.categoryColor
            }
          />
          <p
            className={`mt-2 text-xs font-medium ${
              remaining >= 0 ? "text-success" : "text-destructive"
            }`}
          >
            {remaining >= 0
              ? `${formatCurrency(remaining)} remaining`
              : `${formatCurrency(Math.abs(remaining))} over budget`}
          </p>
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Budget &mdash; {budget.categoryName}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium">
                Monthly Budget Amount
              </label>
              <Input
                name="amount"
                type="number"
                step="1"
                min="0"
                defaultValue={budget.budgeted}
                className="font-figures"
                required
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Budget"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
