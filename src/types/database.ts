export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AccountType =
  | "checking"
  | "savings"
  | "cash"
  | "credit_card"
  | "wallet"
  | "investment";

export type TransactionType = "income" | "expense" | "transfer";
export type CategoryType = "income" | "expense";
export type RecurrenceFrequency =
  | "daily"
  | "weekly"
  | "biweekly"
  | "monthly"
  | "quarterly"
  | "yearly";

export interface Database {
  public: {
    Tables: {
      households: {
        Row: {
          id: string;
          name: string;
          currency: string;
          cycle_start_day: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name?: string;
          currency?: string;
          cycle_start_day?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          currency?: string;
          cycle_start_day?: number;
          created_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          household_id: string;
          display_name: string;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          household_id: string;
          display_name: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          household_id?: string;
          display_name?: string;
          avatar_url?: string | null;
          updated_at?: string;
        };
      };
      accounts: {
        Row: {
          id: string;
          household_id: string;
          name: string;
          type: AccountType;
          currency: string;
          balance: number;
          icon: string;
          color: string;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          name: string;
          type?: AccountType;
          currency?: string;
          balance?: number;
          icon?: string;
          color?: string;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          type?: AccountType;
          currency?: string;
          balance?: number;
          icon?: string;
          color?: string;
          is_active?: boolean;
          sort_order?: number;
          updated_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          household_id: string;
          name: string;
          type: CategoryType;
          icon: string;
          color: string;
          parent_id: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          name: string;
          type: CategoryType;
          icon?: string;
          color?: string;
          parent_id?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          name?: string;
          type?: CategoryType;
          icon?: string;
          color?: string;
          parent_id?: string | null;
          sort_order?: number;
        };
      };
      transactions: {
        Row: {
          id: string;
          household_id: string;
          type: TransactionType;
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
        };
        Insert: {
          id?: string;
          household_id: string;
          type: TransactionType;
          amount: number;
          description: string;
          date?: string;
          category_id?: string | null;
          account_id: string;
          to_account_id?: string | null;
          payment_method?: string | null;
          notes?: string | null;
          tags?: string[];
          receipt_url?: string | null;
          is_recurring?: boolean;
          recurring_id?: string | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          type?: TransactionType;
          amount?: number;
          description?: string;
          date?: string;
          category_id?: string | null;
          account_id?: string;
          to_account_id?: string | null;
          payment_method?: string | null;
          notes?: string | null;
          tags?: string[];
          receipt_url?: string | null;
          is_recurring?: boolean;
          recurring_id?: string | null;
          updated_at?: string;
        };
      };
      budgets: {
        Row: {
          id: string;
          household_id: string;
          category_id: string;
          amount: number;
          month: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          category_id: string;
          amount: number;
          month: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          category_id?: string;
          amount?: number;
          month?: string;
          updated_at?: string;
        };
      };
      recurring_transactions: {
        Row: {
          id: string;
          household_id: string;
          type: TransactionType;
          amount: number;
          description: string;
          category_id: string | null;
          account_id: string;
          to_account_id: string | null;
          frequency: RecurrenceFrequency;
          next_date: string;
          end_date: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          type: TransactionType;
          amount: number;
          description: string;
          category_id?: string | null;
          account_id: string;
          to_account_id?: string | null;
          frequency?: RecurrenceFrequency;
          next_date: string;
          end_date?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          type?: TransactionType;
          amount?: number;
          description?: string;
          category_id?: string | null;
          account_id?: string;
          to_account_id?: string | null;
          frequency?: RecurrenceFrequency;
          next_date?: string;
          end_date?: string | null;
          is_active?: boolean;
          updated_at?: string;
        };
      };
      savings_goals: {
        Row: {
          id: string;
          household_id: string;
          name: string;
          target_amount: number;
          current_amount: number;
          target_date: string | null;
          icon: string;
          color: string;
          is_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          name: string;
          target_amount: number;
          current_amount?: number;
          target_date?: string | null;
          icon?: string;
          color?: string;
          is_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          target_amount?: number;
          current_amount?: number;
          target_date?: string | null;
          icon?: string;
          color?: string;
          is_completed?: boolean;
          updated_at?: string;
        };
      };
    };
    Functions: {
      get_user_household_id: {
        Args: Record<string, never>;
        Returns: string;
      };
    };
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type InsertTables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type UpdateTables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
