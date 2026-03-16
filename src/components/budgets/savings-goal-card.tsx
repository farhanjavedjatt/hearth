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
import { updateSavingsGoalAmount, deleteSavingsGoal } from "@/actions/budgets";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { Pencil, Trash2, Loader2 } from "lucide-react";
import type { Tables } from "@/types/database";

export function SavingsGoalCard({ goal }: { goal: Tables<"savings_goals"> }) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const percent =
    Number(goal.target_amount) > 0
      ? (Number(goal.current_amount) / Number(goal.target_amount)) * 100
      : 0;

  function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const amount = Number(fd.get("current_amount"));

    startTransition(async () => {
      const result = await updateSavingsGoalAmount(goal.id, amount);
      if (result.error) alert(result.error);
      else {
        setEditOpen(false);
        router.refresh();
      }
    });
  }

  function handleDelete() {
    if (!confirm(`Delete savings goal "${goal.name}"?`)) return;
    startTransition(async () => {
      const result = await deleteSavingsGoal(goal.id);
      if (result.error) alert(result.error);
      else router.refresh();
    });
  }

  return (
    <>
      <Card className="relative overflow-hidden group">
        <div
          className="absolute top-0 left-0 w-1 h-full"
          style={{ backgroundColor: goal.color }}
        />
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-semibold">{goal.name}</h3>
            <div className="flex items-center gap-1">
              {goal.is_completed && (
                <span className="text-xs font-medium text-success">
                  Completed
                </span>
              )}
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

          <div className="flex items-baseline gap-1 mb-3">
            <span className="font-figures text-xl font-semibold">
              {formatCurrency(Number(goal.current_amount))}
            </span>
            <span className="text-xs text-muted-foreground">
              of {formatCurrency(Number(goal.target_amount))}
            </span>
          </div>

          <Progress
            value={Number(goal.current_amount)}
            max={Number(goal.target_amount)}
            indicatorColor={goal.color}
          />

          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-muted-foreground">
              {percent.toFixed(0)}% funded
            </span>
            {goal.target_date && (
              <span className="text-xs text-muted-foreground">
                Target: {format(new Date(goal.target_date), "MMM yyyy")}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update &ldquo;{goal.name}&rdquo;</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium">
                Current Amount Saved
              </label>
              <Input
                name="current_amount"
                type="number"
                step="1"
                min="0"
                defaultValue={Number(goal.current_amount)}
                className="font-figures"
                required
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Target: {formatCurrency(Number(goal.target_amount))}
            </p>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Update Amount"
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
