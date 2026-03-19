# Supabase Database Schema Analysis

To ensure your IUOVA platform is fully connected and data-persistent, I recommend maintaining the following **8 tables**. This structure supports all roles (Client, Admin, Vendor) and handles the entire lifecycle from RFQ to Order Delivery.

## 1. Core Profile Tables
These tables handle authentication, user roles, and profile details.

### Table: `users`
Standard user metadata linked to Supabase Auth.
- `id`: UUID (Primary Key, references `auth.users.id`)
- `full_name`: Text
- `role`: Text (Enum: `'client'`, `'vendor'`, `'admin'`)
- `created_at`: Timestamp

### Table: `vendors`
Detailed profiles for providers (linked 1:1 with `users`).
- `id`: UUID (Primary Key, references `users.id`)
- `name`: Text
- `category`: Text
- `rating`: Float (Default: 5.0)
- `verified`: Boolean (Default: false)
- `elite`: Boolean (Default: false)
- `description`, `machinery`, `qc_equipment`: Text
- `website`, `email`, `phone`, `address`: Text
- `created_at`: Timestamp

---

## 2. Business Logic Tables
These tables handle the quoting and order fulfillment engine.

### Table: `rfq`
Requests posted by Clients.
- `id`: UUID (Primary Key)
- `client_id`: UUID (References `users.id`)
- `title`, `description`, `category`, `material`: Text
- `quantity`: Integer
- `timeline`, `target_price`: Text
- `status`: Text (Enum: `'pending'`, `'reviewing'`, `'matched'`, `'closed'`)
- `created_at`: Timestamp

### Table: `orders`
Acts as both **Quotations** and active **Production Orders**.
- `id`: UUID (Primary Key)
- `rfq_id`: UUID (References `rfq.id`)
- `vendor_id`: UUID (References `vendors.id`)
- `amount`: Numeric (The quoted price)
- `status`: Text (Enum: `'pending'`, `'awarded'`, `'in_progress'`, `'completed'`, `'passed'`)
- `progress`: Integer (0-100)
- `stage`: Text (Enum: `'Pending'`, `'Design'`, `'Tooling'`, `'Production'`, `'Inspection'`, `'Shipping'`, `'Completed'`)
- `due_date`: Date
- `created_at`: Timestamp

---

## 3. Support & Enrichment Tables (Recommended)
These tables manage the modern UI features like Certificates and Messaging.

### Table: `vendor_certifications` (New)
Enables the interactive Certifications page.
- `id`: UUID (Primary Key)
- `vendor_id`: UUID (References `vendors.id`)
- `name`, `issuing_body`, `valid_until`: Text
- `status`: Text (Enum: `'Active'`, `'Expired'`, `'Critical'`)
- `created_at`: Timestamp

### Table: `vendor_photos` (New)
For the Factory Photos gallery in the profile.
- `id`: UUID (Primary Key)
- `vendor_id`: UUID (References `vendors.id`)
- `url`: Text
- `caption`: Text
- `created_at`: Timestamp

### Table: `messages` (New)
For the real-time communications between IUOVA and Vendors.
- `id`: UUID (Primary Key)
- `sender_id`: UUID (References `users.id`)
- `receiver_id`: UUID (References `users.id`)
- `order_id`: UUID (Optional, references `orders.id`)
- `content`: Text
- `is_read`: Boolean (Default: false)
- `created_at`: Timestamp

### Table: `shortlists` (New)
For the "Shortlist" feature in the Client portal.
- `id`: UUID (Primary Key)
- `client_id`: UUID (References `users.id`)
- `vendor_id`: UUID (References `vendors.id`)
- `created_at`: Timestamp

---

## Complete Setup Script
I have generated a comprehensive, idempotent SQL script that you can use to set up your entire database in one go. This script safely skips any tables or columns that already exist.

**File Path**: [supabase_setup.sql](file:///c:/Users/pp684/Downloads/antigrav-iuova/your-dream-project-main/supabase_setup.sql)

### How to use:
1. Open your **Supabase Dashboard**.
2. Go to the **SQL Editor**.
3. Create a **New Query**.
4. Copy the contents of [supabase_setup.sql](file:///c:/Users/pp684/Downloads/antigrav-iuova/your-dream-project-main/supabase_setup.sql) and paste them into the editor.
5. Click **Run**.
