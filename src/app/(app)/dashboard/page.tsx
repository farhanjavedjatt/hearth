import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getCycleDay } from "@/lib/get-cycle-day";
import { getCycleRange, getCycleLabel } from "@/lib/cycle";
import { OverviewCards } from "@/components/dashboard/overview-cards";
import { SpendingChart } from "@/components/dashboard/spending-chart";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { BudgetProgress } from "@/components/dashboard/budget-progress";
import { UpcomingBills } from "@/components/dashboard/upcoming-bills";
import { CategoryDonut } from "@/components/dashboard/category-donut";
import { QuickAddButton } from "@/components/dashboard/quick-add";
import { Skeleton } from "@/components/ui/skeleton";
import type { TransactionWithRelations, TransactionWithCategory, BudgetWithCategory, RecurringWithCategory } from "@/types/queries";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

function CardSkeleton() {
  return <Skeleton className="h-36 rounded-[var(--radius-lg)]" />;
}

function ChartSkeleton() {
  return <Skeleton className="h-80 rounded-[var(--radius-lg)]" />;
}

export default async function DashboardPage() {
  const cycleDay = await getCycleDay();
  const cycleLabel = getCycleLabel(cycleDay);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {cycleDay === 1
              ? new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })
              : cycleLabel}
          </p>
        </div>
        <QuickAddButton />
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <OverviewSection cycleDay={cycleDay} />
      </Suspense>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Suspense fallback={<ChartSkeleton />}>
            <ChartSection cycleDay={cycleDay} />
          </Suspense>
          <Suspense fallback={<ChartSkeleton />}>
            <TransactionsSection />
          </Suspense>
        </div>
        <div className="space-y-6">
          <Suspense fallback={<ChartSkeleton />}>
            <CategorySection cycleDay={cycleDay} />
          </Suspense>
          <Suspense fallback={<ChartSkeleton />}>
            <BudgetSection cycleDay={cycleDay} />
          </Suspense>
          <Suspense fallback={<ChartSkeleton />}>
            <BillsSection />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function OverviewSection({ cycleDay }: { cycleDay: number }) {
  const supabase = await createClient();
  const current = getCycleRange(cycleDay, 0);
  const previous = getCycleRange(cycleDay, -1);

  const [currentMonth, lastMonth, savingsGoals] = await Promise.all([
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
    supabase.from("savings_goals").select("current_amount"),
  ]);

  const income = (currentMonth.data ?? [])
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + Number(t.amount), 0);
  const expenses = (currentMonth.data ?? [])
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + Number(t.amount), 0);

  const lastIncome = (lastMonth.data ?? [])
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + Number(t.amount), 0);
  const lastExpenses = (lastMonth.data ?? [])
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + Number(t.amount), 0);

  const totalSavings = (savingsGoals.data ?? []).reduce(
    (s, g) => s + Number(g.current_amount),
    0,
  );

  return (
    <OverviewCards
      data={{
        income,
        expenses,
        savings: totalSavings,
        netCashFlow: income - expenses,
        incomeChange: lastIncome > 0 ? ((income - lastIncome) / lastIncome) * 100 : 0,
        expenseChange: lastExpenses > 0 ? ((expenses - lastExpenses) / lastExpenses) * 100 : 0,
      }}
    />
  );
}

async function ChartSection({ cycleDay }: { cycleDay: number }) {
  const supabase = await createClient();
  const months: { month: string; income: number; expenses: number }[] = [];

  for (let i = 5; i >= 0; i--) {
    const range = getCycleRange(cycleDay, -i);

    const { data } = await supabase
      .from("transactions")
      .select("type, amount")
      .gte("date", range.start)
      .lte("date", range.end);

    const d = new Date(range.start);
    const label = d.toLocaleDateString("en-US", { month: "short" });

    months.push({
      month: label,
      income: (data ?? [])
        .filter((t) => t.type === "income")
        .reduce((s, t) => s + Number(t.amount), 0),
      expenses: (data ?? [])
        .filter((t) => t.type === "expense")
        .reduce((s, t) => s + Number(t.amount), 0),
    });
  }

  return <SpendingChart data={months} />;
}

async function TransactionsSection() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("transactions")
    .select("*, categories(name, icon, color)")
    .order("date", { ascending: false })
    .limit(8) as { data: TransactionWithRelations[] | null };

  return <RecentTransactions transactions={data ?? []} />;
}

async function CategorySection({ cycleDay }: { cycleDay: number }) {
  const supabase = await createClient();
  const current = getCycleRange(cycleDay, 0);

  const { data } = await supabase
    .from("transactions")
    .select("amount, categories(name, color)")
    .eq("type", "expense")
    .gte("date", current.start)
    .lte("date", current.end) as { data: TransactionWithCategory[] | null };

  const catMap = new Map<string, { name: string; value: number; color: string }>();
  for (const tx of data ?? []) {
    const name = tx.categories?.name ?? "Uncategorized";
    const color = tx.categories?.color ?? "var(--color-stone-400)";
    const existing = catMap.get(name);
    if (existing) {
      existing.value += Number(tx.amount);
    } else {
      catMap.set(name, { name, value: Number(tx.amount), color });
    }
  }

  const sorted = Array.from(catMap.values()).sort((a, b) => b.value - a.value);
  return <CategoryDonut data={sorted} />;
}

async function BudgetSection({ cycleDay }: { cycleDay: number }) {
  const supabase = await createClient();
  const current = getCycleRange(cycleDay, 0);
  const budgetMonth = `${new Date(current.start).getFullYear()}-${String(new Date(current.start).getMonth() + 1).padStart(2, "0")}-01`;

  const [budgetsRes, transRes] = await Promise.all([
    supabase
      .from("budgets")
      .select("amount, category_id, categories(name, color)")
      .eq("month", budgetMonth) as unknown as { data: BudgetWithCategory[] | null },
    supabase
      .from("transactions")
      .select("amount, category_id")
      .eq("type", "expense")
      .gte("date", current.start)
      .lte("date", current.end) as unknown as { data: { amount: number; category_id: string | null }[] | null },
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
    categoryName: b.categories?.name ?? "Unknown",
    categoryColor: b.categories?.color ?? "var(--primary)",
    budgeted: Number(b.amount),
    spent: spentByCategory.get(b.category_id) ?? 0,
  }));

  return <BudgetProgress budgets={budgets} />;
}

async function BillsSection() {
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const thirtyDays = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

  const [recurringRes, accountsRes, categoriesRes] = await Promise.all([
    supabase
      .from("recurring_transactions")
      .select("*, categories(name, color)")
      .eq("is_active", true)
      .gte("next_date", today)
      .lte("next_date", thirtyDays)
      .order("next_date"),
    supabase
      .from("accounts")
      .select("*")
      .eq("is_active", true)
      .order("sort_order"),
    supabase
      .from("categories")
      .select("*")
      .order("sort_order"),
  ]);

  return (
    <UpcomingBills
      recurring={(recurringRes.data ?? []) as RecurringWithCategory[]}
      accounts={accountsRes.data ?? []}
      categories={categoriesRes.data ?? []}
    />
  );
}
