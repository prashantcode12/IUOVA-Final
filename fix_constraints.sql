-- ============================================================
-- FIX: SYNCHRONIZE ORDER STAGES CONSTRAINT
-- Run this in Supabase SQL Editor to fix the "violates check constraint" error.
-- ============================================================

-- 1. Drop the old constraint (it might have an old list of stages)
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_stage_check;

-- 2. Add the correct, expanded constraint
ALTER TABLE orders ADD CONSTRAINT orders_stage_check 
CHECK (stage IN ('Pending', 'Design', 'Tooling', 'Production', 'Inspection', 'Shipping', 'Completed'));

-- 3. Also ensure status constraint is up to date
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check 
CHECK (status IN ('pending', 'awarded', 'in_progress', 'completed', 'passed'));

-- 4. Set existing null stages to 'Pending' (Safety)
UPDATE orders SET stage = 'Pending' WHERE stage IS NULL;

-- 5. Add missing attachment_url column to rfq table
ALTER TABLE rfq ADD COLUMN IF NOT EXISTS attachment_url TEXT;
