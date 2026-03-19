import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: resolve(__dirname, '.env.local') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const DUMMY_PASSWORD = "password123";

// User definitions
const usersToCreate = [
  { email: 'client1@demo.com', role: 'client', name: 'Rajan Sharma', company: 'Havells India' },
  { email: 'client2@demo.com', role: 'client', name: 'Anita Desai', company: 'L&T Manufacturing' },
  { email: 'vendor1@demo.com', role: 'vendor', name: 'TechPlas Industries', category: 'Injection Molding' },
  { email: 'vendor2@demo.com', role: 'vendor', name: 'SheetMetal Masters', category: 'Sheet Metal Fabrication' },
  { email: 'admin@demo.com', role: 'admin', name: 'IUOVA Admin' }
];

async function seed() {
  console.log("🚀 Starting database seed...");

  const userIds = {};

  for (const u of usersToCreate) {
    console.log(`\n=> Registering ${u.email}...`);
    
    // 1. Sign up user
    const { data: authData, error: authErr } = await supabase.auth.signUp({
      email: u.email,
      password: DUMMY_PASSWORD,
      options: {
        data: { full_name: u.name, company_name: u.company || '' }
      }
    });

    if (authErr) {
      console.log(`⚠️ User might already exist in auth.users (${u.email}):`, authErr.message);
      // Attempt login to grab auth user
      const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
        email: u.email,
        password: DUMMY_PASSWORD,
      });
      if (signInErr) {
         console.error(`❌ Failed to login existing user ${u.email}. Check if email is confirmed. Error: ${signInErr.message}`);
         continue;
      }
      userIds[u.email] = signInData.user.id;
    } else {
      userIds[u.email] = authData.user.id;
    }

    if (!userIds[u.email]) continue;
    
    // 2. Insert into public.users
    const { error: userInsertErr } = await supabase.from('users').upsert({
      id: userIds[u.email],
      email: u.email,
      full_name: u.name,
      role: u.role
    }, { onConflict: 'id', ignoreDuplicates: true });

    if (userInsertErr) console.error("❌ Error inserting public.users:", userInsertErr.message);
    else console.log(`✅ Registered ${u.email} as ${u.role}`);

    // 3. If Vendor, create Vendor Profile
    if (u.role === 'vendor') {
      const { error: vendorInsertErr } = await supabase.from('vendors').upsert({
        id: userIds[u.email],
        name: u.name,
        email: u.email,
        category: u.category,
        rating: 5,
        verified: true,
        elite: u.email === 'vendor1@demo.com',
        location: u.category === 'Injection Molding' ? 'Pune, Maharashtra' : 'Delhi NCR',
        experience_years: 15,
        employee_count: 120,
        moq: 500
      }, { onConflict: 'id', ignoreDuplicates: true });
      
      if (vendorInsertErr) console.error("❌ Error inserting vendors:", vendorInsertErr.message);
      else console.log(`✅ Created Vendor profile for ${u.name}`);
    }
  }

  // Ensure dependencies exist
  if (!userIds['client1@demo.com'] || !userIds['vendor1@demo.com'] || !userIds['vendor2@demo.com']) {
     console.error("❌ Required users missing, aborting relations setup.");
     return;
  }

  const c1Id = userIds['client1@demo.com'];
  const v1Id = userIds['vendor1@demo.com'];
  const v2Id = userIds['vendor2@demo.com'];

  console.log("\n=> Creating Sample RFQs...");
  
  // Create RFQ 1
  const { data: rfq1, error: rfqErr1 } = await supabase.from('rfq').insert({
    title: 'Fan Motor Housing',
    description: 'High-precision fan motor housing needed in bulk.',
    category: 'Injection Molding',
    material: 'ABS Plastic',
    quantity: '50,000 pcs/year',
    timeline: 'Medium-term (3-6 months)',
    target_price: '₹45/pc',
    user_id: c1Id,
    status: 'matched'
  }).select().single();

  if (rfqErr1) console.error("❌ Error RFQ 1:", rfqErr1.message);
  else console.log("✅ Created RFQ 1 (Fan Motor Housing)");

  // Create RFQ 2
  const { data: rfq2, error: rfqErr2 } = await supabase.from('rfq').insert({
    title: 'Control Panel Enclosure',
    description: 'Standard electrical control panels.',
    category: 'Sheet Metal Fabrication',
    material: 'Aluminium 6061',
    quantity: '1,000 pcs',
    timeline: 'Urgent (2 weeks)',
    target_price: '₹1200/pc',
    user_id: c1Id,
    status: 'pending'
  }).select().single();

  if (rfqErr2) console.error("❌ Error RFQ 2:", rfqErr2.message);
  else console.log("✅ Created RFQ 2 (Control Panel Enclosure)");

  console.log("\n=> Creating Sample Orders / Quotes...");
  
  if (rfq1) {
    const { error: o1Err } = await supabase.from('orders').insert({
      vendor_id: v1Id,
      rfq_id: rfq1.id,
      amount: 42.50,
      status: 'awarded',
      stage: 'Tooling',
      progress: 25
    });
    if (o1Err) console.error("❌ Error Order 1:", o1Err.message);
    else console.log("✅ Vendor 1 awarded Fan Motor Housing");
  }

  if (rfq2) {
    const { error: o2Err } = await supabase.from('orders').insert({
      vendor_id: v2Id,
      rfq_id: rfq2.id,
      amount: 1150.00,
      status: 'pending',
      stage: 'Pending',
      progress: 0
    });
    if (o2Err) console.error("❌ Error Order 2:", o2Err.message);
    else console.log("✅ Vendor 2 quoted Control Panel Enclosure");
  }

  console.log("\n=> Creating Sample Shortlists...");
  const { error: slErr } = await supabase.from('shortlists').insert([
    { client_id: c1Id, vendor_id: v1Id },
    { client_id: c1Id, vendor_id: v2Id }
  ]);
  if (slErr) console.error("❌ Error Shortlists:", slErr.message);
  else console.log("✅ Added vendors to Client 1 shortlist");

  console.log("\n🎉 Seed Complete! All auth accounts are ready.");
  console.log("\nLogin Email        Password        Role");
  console.log("-----------------------------------------");
  usersToCreate.forEach(u => console.log(`${u.email.padEnd(18)} password123     ${u.role}`));
}

seed().catch(console.error);
