import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getCycleDay } from "@/lib/get-cycle-day";
import { getCycleRange } from "@/lib/cycle";
import { formatCurrency } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TrendChart } from "@/components/analytics/trend-chart";
import { CategoryBreakdown } from "@/components/analytics/category-breakdown";
import { AccountSpendChart } from "@/components/analytics/account-spend-chart";
import { Skeleton } from "@/components/ui/skeleton";
import type { TransactionWithCategory, TransactionWithAccount } from "@/types/queries";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Analytics" };

function ChartSkeleton() {
  return <Skeleton className="h-80 rounded-[var(--radius-lg)]" />;
}

export default async function AnalyticsPage() {
  const cycleDay = await getCycleDay();

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Insights across the last 6 cycles
      </p>

      <Suspense fallback={<ChartSkeleton />}>
        <MonthlyTrend cycleDay={cycleDay} />
      </Suspense>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Suspense fallback={<ChartSkeleton />}>
          <CategorySection cycleDay={cycleDay} />
        </Suspense>
        <Suspense fallback={<ChartSkeleton />}>
          <AccountSection cycleDay={cycleDay} />
        </Suspense>
      </div>

      <Suspense fallback={<ChartSkeleton />}>
        <MonthComparison cycleDay={cycleDay} />
      </Suspense>
    </div>
  );
}

async function MonthlyTrend({ cycleDay }: { cycleDay: number }) {
  const supabase = await createClient();
  const months: { month: string; income: number; expenses: number; savings: number }[] = [];

  for (let i = 5; i >= 0; i--) {
    const range = getCycleRange(cycleDay, -i);

    const { data } = await supabase
      .from("transactions")
      .select("type, amount")
      .gte("date", range.start)
      .lte("date", range.end);

    const d = new Date(range.start);
    const label = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });

    const income = (data ?? [])
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + Number(t.amount), 0);
    const expenses = (data ?? [])
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + Number(t.amount), 0);

    months.push({ month: label, income, expenses, savings: income - expenses });
  }

  return <TrendChart data={months} />;
}

async function CategorySection({ cycleDay }: { cycleDay: number }) {
  const supabase = await createClient();
  const oldest = getCycleRange(cycleDay, -2);
  const newest = getCycleRange(cycleDay, 0);

  const { data } = await supabase
    .from("transactions")
    .select("amount, categories(name, color)")
    .eq("type", "expense")
    .gte("date", oldest.start)
    .lte("date", newest.end) as { data: TransactionWithCategory[] | null };

  const catMap = new Map<string, { name: string; value: number; color: string }>();
  for (const tx of data ?? []) {
    const name = tx.categories?.name ?? "Uncategorized";
    const color = tx.categories?.color ?? "#6B6B6F";
    const existing = catMap.get(name);
    if (existing) {
      existing.value += Number(tx.amount);
    } else {
      catMap.set(name, { name, value: Number(tx.amount), color });
    }
  }

  const sorted = Array.from(catMap.values()).sort((a, b) => b.value - a.value);
  return <CategoryBreakdown data={sorted} />;
}

async function AccountSection({ cycleDay }: { cycleDay: number }) {
  const supabase = await createClient();
  const oldest = getCycleRange(cycleDay, -2);
  const newest = getCycleRange(cycleDay, 0);

  const { data } = await supabase
    .from("transactions")
    .select("amount, accounts:account_id(name)")
    .eq("type", "expense")
    .gte("date", oldest.start)
    .lte("date", newest.end) as { data: TransactionWithAccount[] | null };

  const accMap = new Map<string, number>();
  for (const tx of data ?? []) {
    const name = tx.accounts?.name ?? "Unknown";
    accMap.set(name, (accMap.get(name) ?? 0) + Number(tx.amount));
  }

  const sorted = Array.from(accMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  return <AccountSpendChart data={sorted} />;
}

async function MonthComparison({ cycleDay }: { cycleDay: number }) {
  const supabase = await createClient();
  const current = getCycleRange(cycleDay, 0);
  const previous = getCycleRange(cycleDay, -1);

  const [thisMonth, lastMonth] = await Promise.all([
    supabase
      .from("transactions")
      .select("type, amount")
      .gte("date", current.start)
      .lte("date", current.end),
    supabase
      .from("transactions")
      .select("type, amount")
      .gte("date", previous.start)
      .lte("date", previous.end),
  ]);

  function summarize(txs: { type: string; amount: number }[]) {
    const income = txs
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + Number(t.amount), 0);
    const expenses = txs
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + Number(t.amount), 0);
    return { income, expenses, net: income - expenses };
  }

  const cur = summarize(thisMonth.data ?? []);
  const prev = summarize(lastMonth.data ?? []);

  const rows = [
    { label: "Income", current: cur.income, previous: prev.income },
    { label: "Expenses", current: cur.expenses, previous: prev.expenses },
    { label: "Net", current: cur.net, previous: prev.net },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {current.label} vs {previous.label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left py-2 font-medium">Metric</th>
                <th className="text-right py-2 font-medium">Previous</th>
                <th className="text-right py-2 font-medium">Current</th>
                <th className="text-right py-2 font-medium">Change</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const change =
                  row.previous > 0
                    ? ((row.current - row.previous) / row.previous) * 100
                    : 0;
                return (
                  <tr key={row.label} className="border-b border-border last:border-0">
                    <td className="py-3 font-medium">{row.label}</td>
                    <td className="py-3 text-right font-figures">
                      {formatCurrency(row.previous)}
                    </td>
                    <td className="py-3 text-right font-figures font-semibold">
                      {formatCurrency(row.current)}
                    </td>
                    <td
                      className={`py-3 text-right font-figures font-medium ${
                        row.label === "Expenses"
                          ? change <= 0
                            ? "text-success"
                            : "text-destructive"
                          : change >= 0
                            ? "text-success"
                            : "text-destructive"
                      }`}
                    >
                      {change >= 0 ? "+" : ""}
                      {change.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
