-- ============================================================
-- IUOVA PLATFORM: COMPREHENSIVE SEED DATA
-- Run this in your Supabase SQL Editor to populate demo data.
-- ============================================================

-- 1. CLEANUP (Optional - only if you want a fresh start)
-- DELETE FROM messages;
-- DELETE FROM orders;
-- DELETE FROM rfq;
-- DELETE FROM shortlists;
-- DELETE FROM vendor_photos;
-- DELETE FROM vendor_certifications;
-- DELETE FROM vendors;
-- DELETE FROM users;

-- NOTE: If you use this script to insert users directly via SQL, they won't implicitly
-- exist in Supabase Auth (auth.users) unless they register via the portal first. 
-- For a complete seed including Auth, run `npx tsx seed.mjs` instead of this file.

-- 2. CREATE USERS (2 Clients, 2 Vendors, 1 Admin)
INSERT INTO public.users (id, email, full_name, role) VALUES
('11111111-1111-1111-1111-111111111111', 'client1@example.com', 'Rajan Sharma', 'client'),
('22222222-2222-2222-2222-222222222222', 'client2@example.com', 'Anita Desai', 'client'),
('33333333-3333-3333-3333-333333333333', 'vendor1@example.com', 'TechPlas Industries', 'vendor'),
('44444444-4444-4444-4444-444444444444', 'vendor2@example.com', 'SheetMetal Masters', 'vendor'),
('55555555-5555-5555-5555-555555555555', 'admin@example.com', 'IUOVA Admin', 'admin')
ON CONFLICT (id) DO NOTHING;

-- 3. CREATE VENDOR PROFILES
INSERT INTO public.vendors (id, name, email, category, rating, verified, elite, location, experience_years, employee_count, moq, description) VALUES
('33333333-3333-3333-3333-333333333333', 'TechPlas Industries', 'vendor1@example.com', 'Injection Molding', 5, true, true, 'Pune, Maharashtra', 23, 280, 500, 'Specialists in high-precision plastic injection molding for automotive and medical sectors.'),
('44444444-4444-4444-4444-444444444444', 'SheetMetal Masters', 'vendor2@example.com', 'Sheet Metal Fabrication', 4, true, false, 'Delhi NCR', 15, 120, 100, 'Precision laser cutting and CNC bending services with fast turnaround times.')
ON CONFLICT (id) DO NOTHING;

-- 4. CREATE SAMPLE RFQS (From Clients)
INSERT INTO public.rfq (id, user_id, title, category, material, quantity, timeline, target_price, status) VALUES
('61111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Fan Motor Housing', 'Injection Molding', 'ABS Plastc', '50,000 pcs/year', 'Medium-term (3-6 months)', '₹45/pc', 'matched'),
('62222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Control Panel Enclosure', 'Sheet Metal Fabrication', 'Aluminium 6061', '1,000 pcs', 'Urgent (2 weeks)', '₹1200/pc', 'pending'),
('63333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'Base Plate Base', 'CNC Machining', 'Mild Steel', '5,000 pcs', 'Long-term', '₹80/pc', 'pending')
ON CONFLICT (id) DO NOTHING;

-- 5. CREATE SAMPLE ORDERS / QUOTES
INSERT INTO public.orders (id, vendor_id, rfq_id, amount, status, stage, progress) VALUES
('71111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', '61111111-1111-1111-1111-111111111111', 42.50, 'awarded', 'Tooling', 25),
('72222222-2222-2222-2222-222222222222', '44444444-4444-4444-4444-444444444444', '62222222-2222-2222-2222-222222222222', 1150.00, 'pending', 'Pending', 0)
ON CONFLICT (id) DO NOTHING;

-- 6. SAMPLE SHORTLISTS
INSERT INTO public.shortlists (client_id, vendor_id) VALUES
('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333'),
('11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444')
ON CONFLICT DO NOTHING;

-- 7. NOTIFICATIONS / MESSAGES
INSERT INTO public.messages (sender_id, receiver_id, order_id, content) VALUES
('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', '71111111-1111-1111-1111-111111111111', 'We have started the DFM analysis for the mold.')
ON CONFLICT DO NOTHING;
