import { createClient } from '@supabase/supabase-js';

// Test with service role (bypasses RLS)
const admin = createClient(
  'https://afgcakqixnvtixbzrsuu.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Test with anon key (same as website)
const anon = createClient(
  'https://afgcakqixnvtixbzrsuu.supabase.co',
  'sb_publishable_lp_Bs7ekMfkWaH9aYW3HFg_Sq1RmGW5'
);

console.log('=== Service role (bypasses RLS) ===');
const { data: adminData, error: adminErr } = await admin.from('pricing_plans').select('*');
console.log('Error:', adminErr?.message ?? 'none');
console.log('Rows:', adminData?.length ?? 0);
console.log(JSON.stringify(adminData, null, 2));

console.log('\n=== Anon key (same as website) ===');
const { data: anonData, error: anonErr } = await anon.from('pricing_plans').select('*');
console.log('Error:', anonErr?.message ?? 'none');
console.log('Rows:', anonData?.length ?? 0);
