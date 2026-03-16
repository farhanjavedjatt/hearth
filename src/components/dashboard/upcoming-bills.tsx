import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "lucide-react";
import type { RecurringWithCategory } from "@/types/queries";

type Recurring = RecurringWithCategory;

export function UpcomingBills({ recurring }: { recurring: Recurring[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Bills</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          {recurring.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between py-2.5 border-b border-border last:border-0"
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-full bg-muted">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium">{item.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(item.next_date), "MMM d, yyyy")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={item.type as "income" | "expense" | "transfer"} className="hidden sm:inline-flex">{item.type}</Badge>
                <span className="font-figures text-sm font-semibold">
                  {formatCurrency(item.amount)}
                </span>
              </div>
            </div>
          ))}
          {recurring.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No upcoming bills
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
