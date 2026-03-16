"use client";

import { useRealtimeSync } from "@/hooks/use-realtime";

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  useRealtimeSync(["transactions", "accounts", "budgets", "savings_goals"]);
  return <>{children}</>;
}
