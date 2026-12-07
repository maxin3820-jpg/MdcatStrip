import XLSX from 'xlsx';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const SUPABASE_URL = 'https://afgcakqixnvtixbzrsuu.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_SERVICE_ROLE_KEY) {
  console.error('ERROR: Set SUPABASE_SERVICE_ROLE_KEY environment variable first.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Read Excel — first arg is filename, default to the Work and Energy file
const fileName = process.argv[2] ?? 'Work and Energy Practice MCQs.xlsx';
const filePath = join(__dirname, '..', fileName);
const workbook = XLSX.readFile(filePath);

// Use the first sheet (All MCQs)
const ws = workbook.Sheets[workbook.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(ws);

console.log(`Found ${rows.length} rows in "${workbook.SheetNames[0]}"`);



let imported = 0;
let failed = 0;

for (const row of rows) {
  // Skip rows missing required fields
  if (!row.question || !row.option_a || !row.correct_answer) {
    console.warn('Skipping incomplete row:', row.question?.slice(0, 40));
    failed++;
    continue;
  }

  const correctLetter = String(row.correct_answer).trim().toUpperCase();

  if (!['A','B','C','D'].includes(correctLetter)) {
    console.warn(`Skipping row — unrecognised correct_answer "${row.correct_answer}": ${row.question?.slice(0, 40)}`);
    failed++;
    continue;
  }

  const record = {
    mcq_id:         `MCQ_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    subject:        (row.subject ?? 'Physics').trim(),
    question:       row.question,
    option_a:       row.option_a,
    option_b:       row.option_b,
    option_c:       row.option_c,
    option_d:       row.option_d,
    correct_answer: correctLetter,
    explanation:    row.explanation ?? null,
    university:     row.university ?? null,
    province:       row.province ?? null,
    exam_name:      row.exam_name ?? null,
    mcqs_type:      row.mcqs_type ?? 'Practice Paper',
    year:           row.year ?? null,
    phase:          row.phase ?? null,
    chapter:        row.chapter ?? null,
    topic:          row.topic ?? null,
    difficulty:     row.difficulty ?? null,
    source:         row.source ?? null,
    question_image: row.question_image ?? null,
    tags:           row.tags ?? null,
    status:         row.status ?? 'Active',
  };

  const { error } = await supabase.from('mcqs').insert(record);

  if (error) {
    console.error(`Failed (row ${imported + failed + 1}): ${error.message}`);
    failed++;
  } else {
    imported++;
    if (imported % 10 === 0) console.log(`Imported ${imported}…`);
  }
}

console.log('\n=== Done ===');
console.log(`Imported : ${imported}`);
console.log(`Failed   : ${failed}`);
