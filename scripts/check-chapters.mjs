import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://afgcakqixnvtixbzrsuu.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const { data } = await supabase
  .from('past_papers')
  .select('subject, chapter')
  .order('subject')
  .order('chapter');

const map = {};
data?.forEach(({ subject, chapter }) => {
  if (!map[subject]) map[subject] = new Set();
  if (chapter) map[subject].add(chapter);
});

for (const [subject, chapters] of Object.entries(map)) {
  console.log(`\n${subject} (${chapters.size} chapters):`);
  [...chapters].sort().forEach(c => console.log(`  - ${c}`));
}
