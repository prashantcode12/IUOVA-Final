# IUOVA - Project Summary & Active Context
**For the next Developer / AI Assistant**

This document summarizes the current state of the IUOVA Vendor Sourcing Platform to help you pick up exactly where we left off.

## 🏗️ Architecture & Stack
- **Frontend**: React + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend / DB**: Supabase (PostgreSQL + GoTrue Auth)
- **Routing**: Client-side state routing (`currentPage` & `mode` in `AppContext.tsx`)

## 🔑 Authentication & Role Management (CRITICAL)
- **Roles**: `client`, `vendor`, `admin`
- **Schema Quirks**: Supabase Auth uses `auth.users`, but the public schema has its own `public.users` table with `id` set to `gen_random_uuid()`. **Public users.id DOES NOT match auth.users.id.**
- **Lookup Strategy**: `email` is the single source of truth connecting `auth.users` to `public.users`. 
- **Auto-Registration**: Both `ClientLogin.tsx` and `VendorLogin.tsx` use `supabase.auth.signUp()` and immediately `upsert` a row into `public.users` mapping the email and UUID. (It uses `ignoreDuplicates: true` to prevent role overwrites).
- **Session Handling**: `AppContext.tsx` fetches `userRole` from the DB using the active session's email.
- **Portal Gating**: `Index.tsx` enforces that if the mode is `client`, `userRole` MUST be `client` (otherwise it shows `ClientLogin`). If mode is `vendor`, it MUST be `vendor` (otherwise `VendorLogin`). Switching portals signs the user out automatically.

## 🗄️ Database Schema
- `users`: Core table. Columns -> `id`, `email`, `role`, `full_name`
- `vendors`: Vendor profiles linked to vendors. Columns -> `id`, `name`, `category`, `elite`, etc.
- `rfq`: Quotation requests from clients. Columns -> `user_id` (linked to `users.id`), `title`, `category`, `status`, etc.
- `orders`: Link between a Vendor and an RFQ representing Quotes / Active Projects. Columns -> `vendor_id`, `rfq_id`, `amount`, `status`, `stage`, `progress`.
- `shortlists`: Saved vendors for clients (`client_id`, `vendor_id`).
- `messages`: Comms between users tied to an order.

## 🌐 Current Pages & Features Implemented
### Client Portal
- **Dashboard (`ClientHome.tsx`)**: Shows active RFQs, saved vendors, and real stats calculated via `useClient` hook.
- **Vendors (`ClientVendors.tsx`)**: Catalog of vendors with filters.
- **New Request (`ClientNewRequest.tsx`)**: Submit new RFQs to Supabase.
- **Shortlist (`ClientShortlist.tsx`)**: Vendors saved by the active client.

### Vendor Portal
- **Dashboard (`VendorHome.tsx`)**: Shows real quotes, revenue, and order status pulling from `useVendor` hook.
- **Incoming RFQs (`VendorRFQs.tsx`)**: RFQs matching the vendor's category. Custom UI with filtering (New, Quoted, Awarded) and "Submit Quote / Pass" logic.
- **Active Orders (`VendorOrders.tsx`)**: Kanban/List view of awarded jobs, allows updating order `stage` (e.g. Tooling, Production, Shipping) and `progress` percentage.
- **Quotes (`VendorQuotes.tsx`)**: Follow up on open quotes waiting for client approval.
- **Profile (`VendorProfile.tsx`)**: Edit vendor metadata (machinery, QC equipment).

## 🛠️ Data State
- The database is currently seeded with:
  - **2 Clients**: `client1@example.com`, `client2@example.com`
  - **2 Vendors**: `vendor1@example.com`, `vendor2@example.com`
  - **1 Admin**: `admin@example.com`
  - Password for all: `password123`
- (Run `npx tsx seed.mjs` if you ever need to reset the data).

## 🚀 Next Steps / To-Do
- Complete the Admin Portal (which currently has placeholders).
- Implement messaging/chat functionality within specific Orders.
- File upload integration for RFQs and Vendor Certifications.
