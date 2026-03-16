"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

interface AccountData {
  name: string;
  value: number;
}

export function AccountSpendChart({ data }: { data: AccountData[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Account (3mo)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 4, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--color-stone-200)"
                horizontal={false}
              />
              <XAxis
                type="number"
                tick={{ fontSize: 12, fill: "var(--color-stone-500)" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCurrency(Number(v), "PKR", true)}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 11, fill: "var(--color-stone-500)" }}
                tickLine={false}
                axisLine={false}
                width={80}
              />
              <Tooltip
                contentStyle={{
                  background: "white",
                  border: "1px solid var(--color-stone-200)",
                  borderRadius: "var(--radius)",
                  boxShadow: "var(--shadow-md)",
                  fontSize: "13px",
                }}
                formatter={(value) => [formatCurrency(Number(value)), "Spent"]}
              />
              <Bar
                dataKey="value"
                fill="var(--color-forest-500)"
                radius={[0, 4, 4, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
