import { z } from "zod";

export const transactionSchema = z.object({
  type: z.enum(["income", "expense", "transfer"]),
  amount: z.coerce
    .number()
    .positive("Amount must be greater than 0")
    .max(999999999, "Amount too large"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(200, "Description too long"),
  date: z.string().min(1, "Date is required"),
  category_id: z.string().nullable().optional(),
  account_id: z.string().min(1, "Please choose an account"),
  to_account_id: z.string().nullable().optional(),
  payment_method: z.string().nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
  tags: z.array(z.string()).optional().default([]),
});

export type TransactionFormValues = z.infer<typeof transactionSchema>;

export const accountSchema = z.object({
  name: z
    .string()
    .min(1, "Account name is required")
    .max(50, "Name too long"),
  type: z.enum([
    "checking",
    "savings",
    "cash",
    "credit_card",
    "wallet",
    "investment",
  ]),
  balance: z.coerce.number(),
  currency: z.string().default("PKR"),
  icon: z.string().default("wallet"),
  color: z.string().default("#1B4332"),
});

export type AccountFormValues = z.infer<typeof accountSchema>;

export const budgetSchema = z.object({
  category_id: z.string().min(1, "Please choose a category"),
  amount: z.coerce.number().min(0, "Budget must be 0 or more"),
  month: z.string().min(1, "Select a month"),
});

export type BudgetFormValues = z.infer<typeof budgetSchema>;

export const savingsGoalSchema = z.object({
  name: z.string().min(1, "Goal name is required").max(100),
  target_amount: z.coerce.number().positive("Target must be greater than 0"),
  current_amount: z.coerce.number().min(0).default(0),
  target_date: z.string().nullable().optional(),
  icon: z.string().default("piggy-bank"),
  color: z.string().default("#C5962A"),
});

export type SavingsGoalFormValues = z.infer<typeof savingsGoalSchema>;

export const recurringTransactionSchema = z.object({
  type: z.enum(["income", "expense", "transfer"]),
  amount: z.coerce
    .number()
    .positive("Amount must be greater than 0")
    .max(999999999, "Amount too large"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(200, "Description too long"),
  category_id: z.string().nullable().optional(),
  account_id: z.string().min(1, "Please choose an account"),
  to_account_id: z.string().nullable().optional(),
  frequency: z.enum(["daily", "weekly", "biweekly", "monthly", "quarterly", "yearly"]),
  next_date: z.string().min(1, "Next date is required"),
  end_date: z.string().nullable().optional(),
});

export type RecurringTransactionFormValues = z.infer<typeof recurringTransactionSchema>;

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
