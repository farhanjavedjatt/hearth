export interface TransactionWithRelations {
  id: string;
  household_id: string;
  type: string;
  amount: number;
  description: string;
  date: string;
  category_id: string | null;
  account_id: string;
  to_account_id: string | null;
  payment_method: string | null;
  notes: string | null;
  tags: string[];
  receipt_url: string | null;
  is_recurring: boolean;
  recurring_id: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  categories: { name: string; icon: string; color: string } | null;
  accounts: { name: string } | null;
}

export interface TransactionWithCategory {
  amount: number;
  type: string;
  categories: { name: string; color: string } | null;
}

export interface TransactionWithAccount {
  amount: number;
  accounts: { name: string } | null;
}

export interface RecurringWithCategory {
  id: string;
  household_id: string;
  type: string;
  amount: number;
  description: string;
  category_id: string | null;
  account_id: string;
  to_account_id: string | null;
  frequency: string;
  next_date: string;
  end_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  categories: { name: string; color: string } | null;
}

export interface BudgetWithCategory {
  id: string;
  amount: number;
  category_id: string;
  month: string;
  categories: { name: string; color: string; icon: string } | null;
}
