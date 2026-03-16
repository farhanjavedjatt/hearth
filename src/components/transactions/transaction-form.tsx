"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { transactionSchema, type TransactionFormValues } from "@/lib/validations";
import { createTransaction, updateTransaction } from "@/actions/transactions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PAYMENT_METHODS } from "@/lib/constants";
import { Loader2 } from "lucide-react";
import type { Tables } from "@/types/database";

interface TransactionFormProps {
  accounts: Tables<"accounts">[];
  categories: Tables<"categories">[];
  transaction?: Tables<"transactions"> | null;
}

export function TransactionForm({
  accounts,
  categories,
  transaction,
}: TransactionFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const isEditing = !!transaction;

  const {
    register,
    handleSubmit,
    watch,
    setError: setFieldError,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    defaultValues: {
      type: transaction?.type ?? "expense",
      amount: transaction?.amount ?? undefined,
      description: transaction?.description ?? "",
      date: transaction?.date ?? new Date().toISOString().slice(0, 10),
      category_id: transaction?.category_id ?? undefined,
      account_id: transaction?.account_id ?? undefined,
      to_account_id: transaction?.to_account_id ?? undefined,
      payment_method: transaction?.payment_method ?? undefined,
      notes: transaction?.notes ?? "",
      tags: transaction?.tags ?? [],
    },
  });

  const txType = watch("type");
  const filteredCategories = categories.filter(
    (c) => c.type === (txType === "income" ? "income" : "expense"),
  );

  function onSubmit(data: TransactionFormValues) {
    setError(null);

    const parsed = transactionSchema.safeParse(data);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof TransactionFormValues;
        if (field) {
          setFieldError(field, { message: issue.message });
        }
      }
      return;
    }

    const fd = new FormData();
    Object.entries(parsed.data).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        fd.set(key, Array.isArray(value) ? value.join(",") : String(value));
      }
    });

    startTransition(async () => {
      const result = isEditing
        ? await updateTransaction(transaction!.id, fd)
        : await createTransaction(fd);

      if (result.error) {
        setError(result.error);
      } else {
        router.push("/transactions");
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      <div className="flex gap-2">
        {(["expense", "income", "transfer"] as const).map((t) => (
          <label key={t} className="flex-1">
            <input
              type="radio"
              value={t}
              {...register("type")}
              className="peer sr-only"
            />
            <div className="peer-checked:bg-primary peer-checked:text-primary-foreground text-center py-2.5 rounded-[var(--radius)] border border-border text-sm font-medium cursor-pointer transition-all hover:bg-muted peer-checked:border-primary capitalize">
              {t}
            </div>
          </label>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Amount</label>
          <Input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            className="font-figures text-lg"
            error={errors.amount?.message}
            {...register("amount")}
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Date</label>
          <Input
            type="date"
            error={errors.date?.message}
            {...register("date")}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium">Description</label>
        <Input
          placeholder="What was this for?"
          error={errors.description?.message}
          {...register("description")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {txType !== "transfer" && (
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Category</label>
            <Select error={errors.category_id?.message} {...register("category_id")}>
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
          <Select error={errors.account_id?.message} {...register("account_id")}>
            <option value="">Select account</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {txType === "transfer" && (
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">To Account</label>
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

      <div className="space-y-1.5">
        <label className="block text-sm font-medium">Payment Method</label>
        <Select {...register("payment_method")}>
          <option value="">Select method</option>
          {PAYMENT_METHODS.map((pm) => (
            <option key={pm.value} value={pm.value}>
              {pm.label}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Notes</label>
          <Input placeholder="Optional notes" {...register("notes")} />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Tags</label>
          <Input
            placeholder="comma, separated, tags"
            {...register("tags")}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-[var(--radius)] bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="animate-spin" />
              {isEditing ? "Saving..." : "Adding..."}
            </>
          ) : isEditing ? (
            "Save Changes"
          ) : (
            "Add Transaction"
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
