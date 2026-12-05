import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://afgcakqixnvtixbzrsuu.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const { data, error } = await supabase
  .from('past_papers')
  .select('mcq_id, year, province, exam_name, subject')
  .limit(3);

if (error) {
  console.log('Error:', error.message);
} else {
  console.log('Sample rows:', JSON.stringify(data, null, 2));
}

// Count by year + province
const { data: all } = await supabase
  .from('past_papers')
  .select('year, province, exam_name');

const groups = {};
all?.forEach(r => {
  const key = `${r.year} | ${r.province} | ${r.exam_name}`;
  groups[key] = (groups[key] || 0) + 1;
});
console.log('\nGroups:', JSON.stringify(groups, null, 2));
