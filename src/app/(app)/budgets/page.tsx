import { createClient } from "@/lib/supabase/server";
import { getCycleDay } from "@/lib/get-cycle-day";
import { getCycleRange, getCycleLabel, getCycleBudgetMonth } from "@/lib/cycle";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { BudgetForm } from "@/components/budgets/budget-form";
import { BudgetCard } from "@/components/budgets/budget-card";
import { SavingsGoalCard } from "@/components/budgets/savings-goal-card";
import { SavingsGoalForm } from "@/components/budgets/savings-goal-form";
import type { BudgetWithCategory } from "@/types/queries";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Budgets & Goals" };

export default async function BudgetsPage() {
  const supabase = await createClient();
  const cycleDay = await getCycleDay();
  const current = getCycleRange(cycleDay, 0);
  const monthStr = getCycleBudgetMonth(cycleDay, 0);
  const periodLabel = cycleDay === 1
    ? new Date(current.start).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : getCycleLabel(cycleDay);

  const [budgetsRes, transRes, categoriesRes, goalsRes] = await Promise.all([
    supabase
      .from("budgets")
      .select("*, categories(name, color, icon)")
      .eq("month", monthStr) as unknown as { data: BudgetWithCategory[] | null },
    supabase
      .from("transactions")
      .select("amount, category_id")
      .eq("type", "expense")
      .gte("date", current.start)
      .lte("date", current.end) as unknown as { data: { amount: number; category_id: string | null }[] | null },
    supabase
      .from("categories")
      .select("*")
      .eq("type", "expense")
      .order("sort_order"),
    supabase.from("savings_goals").select("*").order("created_at"),
  ]);

  const spentByCategory = new Map<string, number>();
  for (const tx of transRes.data ?? []) {
    if (tx.category_id) {
      spentByCategory.set(
        tx.category_id,
        (spentByCategory.get(tx.category_id) ?? 0) + Number(tx.amount),
      );
    }
  }

  const budgets = (budgetsRes.data ?? []).map((b) => ({
    id: b.id,
    category_id: b.category_id,
    categoryName: b.categories?.name ?? "Unknown",
    categoryColor: b.categories?.color ?? "var(--primary)",
    budgeted: Number(b.amount),
    spent: spentByCategory.get(b.category_id) ?? 0,
  }));

  const totalBudgeted = budgets.reduce((s, b) => s + b.budgeted, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Total Budgeted</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="font-figures text-2xl font-semibold">
              {formatCurrency(totalBudgeted)}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="font-figures text-2xl font-semibold text-destructive">
              {formatCurrency(totalSpent)}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Remaining</CardTitle>
          </CardHeader>
          <CardContent>
            <span
              className={`font-figures text-2xl font-semibold ${
                totalBudgeted - totalSpent >= 0 ? "text-success" : "text-destructive"
              }`}
            >
              {formatCurrency(totalBudgeted - totalSpent)}
            </span>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold">
            Category Budgets &mdash; {periodLabel}
          </h2>
          <BudgetForm categories={categoriesRes.data ?? []} month={monthStr} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {budgets.map((budget) => (
            <BudgetCard key={budget.id} budget={budget} month={monthStr} />
          ))}
          {budgets.length === 0 && (
            <Card className="col-span-full">
              <CardContent className="p-8 text-center text-muted-foreground">
                No budgets set for this period. Click &ldquo;Add Budget&rdquo; to
                start.
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold">Savings Goals</h2>
          <SavingsGoalForm />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(goalsRes.data ?? []).map((goal) => (
            <SavingsGoalCard key={goal.id} goal={goal} />
          ))}
          {(goalsRes.data ?? []).length === 0 && (
            <Card className="col-span-full">
              <CardContent className="p-8 text-center text-muted-foreground">
                No savings goals yet. Click &ldquo;Add Goal&rdquo; to start saving.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
