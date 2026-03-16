import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface BudgetItem {
  categoryName: string;
  categoryColor: string;
  budgeted: number;
  spent: number;
}

export function BudgetProgress({ budgets }: { budgets: BudgetItem[] }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Budget Progress</CardTitle>
          <Link
            href="/budgets"
            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Manage
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {budgets.map((budget) => {
            const percent =
              budget.budgeted > 0
                ? (budget.spent / budget.budgeted) * 100
                : 0;
            const isOver = percent > 100;

            return (
              <div key={budget.categoryName} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{budget.categoryName}</span>
                  <span className="font-figures text-xs text-muted-foreground">
                    {formatCurrency(budget.spent)} / {formatCurrency(budget.budgeted)}
                  </span>
                </div>
                <Progress
                  value={budget.spent}
                  max={budget.budgeted}
                  indicatorColor={
                    isOver ? "var(--color-coral-400)" : budget.categoryColor
                  }
                />
              </div>
            );
          })}
          {budgets.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No budgets set for this month
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
