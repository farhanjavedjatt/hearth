-- Run this in your Supabase SQL Editor to add billing cycle support.
-- cycle_start_day: 1 = standard calendar months, 15 = cycle runs 15th–14th, etc.
ALTER TABLE households
  ADD COLUMN IF NOT EXISTS cycle_start_day integer NOT NULL DEFAULT 1
  CHECK (cycle_start_day >= 1 AND cycle_start_day <= 28);
