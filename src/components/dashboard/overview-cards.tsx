import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ArrowUpDown,
} from "lucide-react";

interface OverviewData {
  income: number;
  expenses: number;
  savings: number;
  netCashFlow: number;
  incomeChange: number;
  expenseChange: number;
}

export function OverviewCards({ data }: { data: OverviewData }) {
  const cards = [
    {
      title: "Income",
      value: data.income,
      change: data.incomeChange,
      icon: TrendingUp,
      iconBg: "bg-[var(--color-moss-50)]",
      iconColor: "text-[var(--color-moss-400)]",
    },
    {
      title: "Expenses",
      value: data.expenses,
      change: data.expenseChange,
      icon: TrendingDown,
      iconBg: "bg-[var(--color-coral-50)]",
      iconColor: "text-[var(--color-coral-400)]",
    },
    {
      title: "Net Cash Flow",
      value: data.netCashFlow,
      change: null,
      icon: ArrowUpDown,
      iconBg: "bg-[var(--color-forest-50)]",
      iconColor: "text-[var(--color-forest-500)]",
    },
    {
      title: "Total Savings",
      value: data.savings,
      change: null,
      icon: PiggyBank,
      iconBg: "bg-[var(--color-gold-50)]",
      iconColor: "text-[var(--color-gold-400)]",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{card.title}</CardTitle>
              <div
                className={`flex items-center justify-center w-9 h-9 rounded-[var(--radius)] ${card.iconBg}`}
              >
                <card.icon className={`h-[18px] w-[18px] ${card.iconColor}`} />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div
              className={`font-figures text-2xl font-semibold tracking-tight ${
                card.value < 0 ? "text-destructive" : "text-foreground"
              }`}
            >
              {formatCurrency(card.value)}
            </div>
            {card.change !== null && (
              <p className="mt-1 text-xs text-muted-foreground">
                <span
                  className={
                    card.change >= 0 ? "text-success" : "text-destructive"
                  }
                >
                  {card.change >= 0 ? "+" : ""}
                  {card.change.toFixed(1)}%
                </span>{" "}
                vs last month
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
