"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
import { updateAccount, deleteAccount } from "@/actions/accounts";
import { formatCurrency } from "@/lib/utils";
import { ACCOUNT_TYPE_LABELS } from "@/lib/constants";
import { Pencil, Trash2, Loader2 } from "lucide-react";

interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
  currency: string;
  color: string;
  icon: string;
  is_active: boolean;
}

export function AccountCard({ account }: { account: Account }) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await updateAccount(account.id, fd);
      if (result.error) {
        setError(result.error);
      } else {
        setEditOpen(false);
        router.refresh();
      }
    });
  }

  function handleDelete() {
    if (!confirm(`Delete "${account.name}"? Transactions linked to this account will also be affected.`)) return;
    startTransition(async () => {
      const result = await deleteAccount(account.id);
      if (result.error) alert(result.error);
      else router.refresh();
    });
  }

  return (
    <>
      <Card className="relative overflow-hidden group">
        <div
          className="absolute top-0 left-0 w-1 h-full"
          style={{ backgroundColor: account.color }}
        />
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-foreground font-medium text-base">
              {account.name}
            </CardTitle>
            <div className="flex items-center gap-1">
              <Badge variant="muted">
                {ACCOUNT_TYPE_LABELS[account.type] ?? account.type}
              </Badge>
              <Button
                variant="ghost"
                size="icon-sm"
                className="sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className="sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                onClick={handleDelete}
                disabled={isPending}
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <span
            className={`font-figures text-2xl font-semibold ${Number(account.balance) < 0 ? "text-destructive" : "text-foreground"}`}
          >
            {formatCurrency(Number(account.balance))}
          </span>
          <p className="mt-1 text-xs text-muted-foreground">
            {account.currency}
            {!account.is_active && " · Inactive"}
          </p>
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Account</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium">Account Name</label>
              <Input name="name" defaultValue={account.name} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Type</label>
                <Select name="type" defaultValue={account.type}>
                  <option value="checking">Checking</option>
                  <option value="savings">Savings</option>
                  <option value="cash">Cash</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="wallet">Digital Wallet</option>
                  <option value="investment">Investment</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Balance</label>
                <Input
                  name="balance"
                  type="number"
                  step="0.01"
                  defaultValue={account.balance}
                  className="font-figures"
                />
              </div>
            </div>
            <input type="hidden" name="currency" value={account.currency} />
            <input type="hidden" name="icon" value={account.icon} />
            <input type="hidden" name="color" value={account.color} />

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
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
