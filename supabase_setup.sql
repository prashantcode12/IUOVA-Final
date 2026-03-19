-- IUOVA PLATFORM: COMPLETE DATABASE SCHEMA SETUP
-- This script is idempotent: it will only create or add what's missing.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  full_name TEXT,
  email TEXT,
  role TEXT CHECK (role IN ('client', 'vendor', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. VENDORS TABLE
CREATE TABLE IF NOT EXISTS vendors (
  id UUID PRIMARY KEY REFERENCES users(id),
  name TEXT,
  category TEXT,
  rating FLOAT DEFAULT 5.0,
  verified BOOLEAN DEFAULT false,
  elite BOOLEAN DEFAULT false,
  website TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  location TEXT,
  description TEXT,
  machinery TEXT,
  qc_equipment TEXT,
  certifications JSONB DEFAULT '[]'::jsonb,
  photos JSONB DEFAULT '[]'::jsonb,
  experience_years INTEGER DEFAULT 10,
  employee_count INTEGER DEFAULT 100,
  moq INTEGER DEFAULT 500,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. RFQ TABLE
CREATE TABLE IF NOT EXISTS rfq (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id), -- client who posted
  title TEXT,
  description TEXT,
  category TEXT,
  material TEXT,
  quantity TEXT,
  timeline TEXT,
  target_price TEXT,
  attachment_url TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'matched', 'closed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 4. ORDERS TABLE (Quotations + production tracking)
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rfq_id UUID REFERENCES rfq(id),
  vendor_id UUID REFERENCES vendors(id),
  amount NUMERIC,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'awarded', 'in_progress', 'completed', 'passed')),
  progress INTEGER DEFAULT 0,
  stage TEXT DEFAULT 'Pending' CHECK (stage IN ('Pending', 'Design', 'Tooling', 'Production', 'Inspection', 'Shipping', 'Completed')),
  due_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 5. MESSAGES TABLE
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID REFERENCES users(id),
  receiver_id UUID REFERENCES users(id),
  order_id UUID REFERENCES orders(id),
  content TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 6. SHORTLISTS TABLE
CREATE TABLE IF NOT EXISTS shortlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID REFERENCES users(id),
  vendor_id UUID REFERENCES vendors(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 7. VENDOR_CERTIFICATIONS (Optional separate table for advanced queries)
CREATE TABLE IF NOT EXISTS vendor_certifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vendor_id UUID REFERENCES vendors(id),
  name TEXT,
  issuing_body TEXT,
  valid_until TEXT,
  status TEXT DEFAULT 'Active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 8. VENDOR_PHOTOS (Optional separate table for advanced queries)
CREATE TABLE IF NOT EXISTS vendor_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vendor_id UUID REFERENCES vendors(id),
  url TEXT,
  caption TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- IDEMPOTENT COLUMN ADDITIONS (Safety for existing tables)
DO $$ 
BEGIN 
    -- USERS COLUMNS
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='full_name') THEN
        ALTER TABLE users ADD COLUMN full_name TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='email') THEN
        ALTER TABLE users ADD COLUMN email TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='role') THEN
        ALTER TABLE users ADD COLUMN role TEXT CHECK (role IN ('client', 'vendor', 'admin'));
    END IF;

    -- VENDORS COLUMNS
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='verified') THEN
        ALTER TABLE vendors ADD COLUMN verified BOOLEAN DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='elite') THEN
        ALTER TABLE vendors ADD COLUMN elite BOOLEAN DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='website') THEN
        ALTER TABLE vendors ADD COLUMN website TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='email') THEN
        ALTER TABLE vendors ADD COLUMN email TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='phone') THEN
        ALTER TABLE vendors ADD COLUMN phone TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='address') THEN
        ALTER TABLE vendors ADD COLUMN address TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='location') THEN
        ALTER TABLE vendors ADD COLUMN location TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='description') THEN
        ALTER TABLE vendors ADD COLUMN description TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='machinery') THEN
        ALTER TABLE vendors ADD COLUMN machinery TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='qc_equipment') THEN
        ALTER TABLE vendors ADD COLUMN qc_equipment TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='certifications') THEN
        ALTER TABLE vendors ADD COLUMN certifications JSONB DEFAULT '[]'::jsonb;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='photos') THEN
        ALTER TABLE vendors ADD COLUMN photos JSONB DEFAULT '[]'::jsonb;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='experience_years') THEN
        ALTER TABLE vendors ADD COLUMN experience_years INTEGER DEFAULT 10;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='employee_count') THEN
        ALTER TABLE vendors ADD COLUMN employee_count INTEGER DEFAULT 100;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='moq') THEN
        ALTER TABLE vendors ADD COLUMN moq INTEGER DEFAULT 500;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='vendors' AND column_name='tags') THEN
        ALTER TABLE vendors ADD COLUMN tags TEXT[] DEFAULT '{}';
    END IF;

    -- ORDERS COLUMNS
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' AND column_name='progress') THEN
        ALTER TABLE orders ADD COLUMN progress INTEGER DEFAULT 0;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' AND column_name='stage') THEN
        ALTER TABLE orders ADD COLUMN stage TEXT DEFAULT 'Pending';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' AND column_name='due_date') THEN
        ALTER TABLE orders ADD COLUMN due_date TIMESTAMP WITH TIME ZONE;
    END IF;

    -- RFQ COLUMNS
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='rfq' AND column_name='user_id') THEN
        ALTER TABLE rfq ADD COLUMN user_id UUID REFERENCES users(id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='rfq' AND column_name='material') THEN
        ALTER TABLE rfq ADD COLUMN material TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='rfq' AND column_name='category') THEN
        ALTER TABLE rfq ADD COLUMN category TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='rfq' AND column_name='quantity') THEN
        ALTER TABLE rfq ADD COLUMN quantity TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='rfq' AND column_name='timeline') THEN
        ALTER TABLE rfq ADD COLUMN timeline TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='rfq' AND column_name='target_price') THEN
        ALTER TABLE rfq ADD COLUMN target_price TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='rfq' AND column_name='status') THEN
        ALTER TABLE rfq ADD COLUMN status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'matched', 'closed'));
    END IF;
END $$;
