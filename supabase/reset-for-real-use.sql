-- ============================================================
-- Hearth: Reset for Real Use
-- ============================================================
-- Run this in Supabase SQL Editor to:
--   1. Delete all sample data (transactions, budgets, etc.)
--   2. Delete sample accounts (you'll create your own)
--   3. Update household currency to PKR
--   4. Keep: household, profiles, categories (you need these)
-- ============================================================

-- Delete in correct order (foreign keys matter)
delete from transactions;
delete from budgets;
delete from recurring_transactions;
delete from savings_goals;
delete from accounts;

-- Update household currency to PKR
update households set currency = 'PKR';

-- Done! Your household, profiles, and categories are intact.
-- You can now add your own accounts and start tracking.
