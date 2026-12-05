import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://afgcakqixnvtixbzrsuu.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Count total records
const { data: allRecords, error: countError } = await supabase
  .from('past_papers')
  .select('*', { count: 'exact', head: true });

console.log('Total records in past_papers:', allRecords);

// Get subject breakdown
const { data: subjects, error: subjectError } = await supabase
  .from('past_papers')
  .select('subject');

if (subjects) {
  const subjectCounts = subjects.reduce((acc, { subject }) => {
    acc[subject] = (acc[subject] || 0) + 1;
    return acc;
  }, {});
  
  console.log('\n=== Subject Breakdown ===');
  Object.entries(subjectCounts).forEach(([subject, count]) => {
    console.log(`${subject}: ${count} MCQs`);
  });
}

// Sample records
const { data: sample, error: sampleError } = await supabase
  .from('past_papers')
  .select('mcq_id, question, subject, year')
  .limit(3);

console.log('\n=== Sample Records ===');
sample?.forEach(record => {
  console.log(`\n${record.mcq_id}`);
  console.log(`Subject: ${record.subject} | Year: ${record.year}`);
  console.log(`Q: ${record.question.substring(0, 80)}...`);
});
