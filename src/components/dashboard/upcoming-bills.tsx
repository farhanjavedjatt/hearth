"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { FREQUENCY_LABELS } from "@/lib/constants";
import {
  recurringTransactionSchema,
  type RecurringTransactionFormValues,
} from "@/lib/validations";
import {
  createRecurringTransaction,
  markBillPaid,
  deleteRecurringTransaction,
} from "@/actions/recurring";
import { Calendar, Plus, Check, Trash2, Loader2 } from "lucide-react";
import type { RecurringWithCategory } from "@/types/queries";
import type { Tables } from "@/types/database";

interface UpcomingBillsProps {
  recurring: RecurringWithCategory[];
  accounts: Tables<"accounts">[];
  categories: Tables<"categories">[];
}

export function UpcomingBills({
  recurring,
  accounts,
  categories,
}: UpcomingBillsProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<RecurringTransactionFormValues>({
    defaultValues: {
      type: "expense",
      frequency: "monthly",
      next_date: new Date().toISOString().slice(0, 10),
    },
  });

  const txType = watch("type");
  const filteredCategories = categories.filter(
    (c) => c.type === (txType === "income" ? "income" : "expense"),
  );

  function onSubmit(data: RecurringTransactionFormValues) {
    setError(null);
    const parsed = recurringTransactionSchema.safeParse(data);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Validation failed");
      return;
    }

    const fd = new FormData();
    Object.entries(parsed.data).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        fd.set(key, String(value));
      }
    });

    startTransition(async () => {
      const result = await createRecurringTransaction(fd);
      if (result.error) {
        setError(result.error);
      } else {
        setDialogOpen(false);
        reset();
        setError(null);
        router.refresh();
      }
    });
  }

  function handleMarkPaid(id: string) {
    setPendingId(id);
    startTransition(async () => {
      const result = await markBillPaid(id);
      if (result.error) {
        setError(result.error);
      }
      setPendingId(null);
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    setPendingId(id);
    startTransition(async () => {
      const result = await deleteRecurringTransaction(id);
      if (result.error) {
        setError(result.error);
      }
      setPendingId(null);
      router.refresh();
    });
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Upcoming Bills</CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDialogOpen(true)}
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-3 rounded-[var(--radius)] bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          )}
          <div className="space-y-1">
            {recurring.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between py-2.5 border-b border-border last:border-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center justify-center w-9 h-9 rounded-full bg-muted shrink-0">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {item.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(item.next_date), "MMM d, yyyy")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  <Badge
                    variant={item.type as "income" | "expense" | "transfer"}
                    className="hidden sm:inline-flex"
                  >
                    {item.type}
                  </Badge>
                  <span className="font-figures text-sm font-semibold">
                    {formatCurrency(item.amount)}
                  </span>
                  <button
                    onClick={() => handleMarkPaid(item.id)}
                    disabled={isPending && pendingId === item.id}
                    className="flex items-center justify-center w-7 h-7 rounded-full text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors disabled:opacity-50"
                    title="Mark as paid"
                  >
                    {isPending && pendingId === item.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    disabled={isPending && pendingId === item.id}
                    className="flex items-center justify-center w-7 h-7 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors disabled:opacity-50"
                    title="Delete bill"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Recurring Bill</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="flex gap-2">
              {(["expense", "income", "transfer"] as const).map((t) => (
                <label key={t} className="flex-1">
                  <input
                    type="radio"
                    value={t}
                    {...register("type")}
                    className="peer sr-only"
                  />
                  <div className="peer-checked:bg-primary peer-checked:text-primary-foreground text-center py-2 rounded-[var(--radius)] border border-border text-sm font-medium cursor-pointer transition-all hover:bg-muted peer-checked:border-primary capitalize">
                    {t}
                  </div>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Amount</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  className="font-figures"
                  error={errors.amount?.message}
                  {...register("amount")}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Frequency</label>
                <Select
                  error={errors.frequency?.message}
                  {...register("frequency")}
                >
                  {Object.entries(FREQUENCY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium">Description</label>
              <Input
                placeholder="e.g. Netflix, Rent, Electric"
                error={errors.description?.message}
                {...register("description")}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">
                  Next Due Date
                </label>
                <Input
                  type="date"
                  error={errors.next_date?.message}
                  {...register("next_date")}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">
                  End Date <span className="text-muted-foreground">(opt)</span>
                </label>
                <Input type="date" {...register("end_date")} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {txType !== "transfer" && (
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Category</label>
                  <Select {...register("category_id")}>
                    <option value="">Select category</option>
                    {filteredCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">
                  {txType === "transfer" ? "From Account" : "Account"}
                </label>
                <Select
                  error={errors.account_id?.message}
                  {...register("account_id")}
                >
                  <option value="">Select account</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </Select>
              </div>
              {txType === "transfer" && (
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">
                    To Account
                  </label>
                  <Select {...register("to_account_id")}>
                    <option value="">Select destination</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-[var(--radius)] bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <Button type="submit" disabled={isPending} className="flex-1">
                {isPending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Adding...
                  </>
                ) : (
                  "Add Bill"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDialogOpen(false);
                  reset();
                  setError(null);
                }}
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
