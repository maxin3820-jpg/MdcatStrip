import XLSX from 'xlsx';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Supabase credentials
const SUPABASE_URL = 'https://afgcakqixnvtixbzrsuu.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Read the Excel file
const filePath = join(__dirname, '..', 'past papers', 'Sindh_MDCAT_2025_MCQs_No_ID.xlsx');
const workbook = XLSX.readFile(filePath, { type: 'file' });

// Get the first sheet
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];

// Convert to JSON
const data = XLSX.utils.sheet_to_json(worksheet);

console.log(`Found ${data.length} rows in the Excel file`);
console.log('Sample row:', JSON.stringify(data[0], null, 2));

// Transform and import data
let imported = 0;
let failed = 0;

for (const row of data) {
  try {
    // Map Excel columns to database columns
    const record = {
      mcq_id: row.mcq_id || row.id || `SINDH_2025_${imported + 1}`,
      question: row.question,
      option_a: row.option_a,
      option_b: row.option_b,
      option_c: row.option_c,
      option_d: row.option_d,
      correct_answer: row.correct_answer,
      explanation: row.explanation || null,
      university: row.university || 'Sindh MDCAT',
      exam_name: row.exam_name || 'Sindh MDCAT 2025',
      mcqs_type: row.mcqs_type || row.type || 'Past Paper',
      year: row.year || 2025,
      phase: row.phase || null,
      province: row.province || 'Sindh',
      subject: row.subject,
      chapter: row.chapter || null,
      topic: row.topic || null,
      difficulty: row.difficulty || null,
      source: row.source || 'Sindh MDCAT 2025',
      question_image: row.question_image || null,
      tags: row.tags || null,
      status: row.status || 'active'
    };

    const { error } = await supabase
      .from('past_papers')
      .insert(record);

    if (error) {
      console.error(`Failed to import row ${imported + 1}:`, error.message);
      failed++;
    } else {
      imported++;
      if (imported % 10 === 0) {
        console.log(`Imported ${imported} rows...`);
      }
    }
  } catch (err) {
    console.error(`Error processing row ${imported + 1}:`, err.message);
    failed++;
  }
}

console.log('\n=== Import Summary ===');
console.log(`Total rows: ${data.length}`);
console.log(`Successfully imported: ${imported}`);
console.log(`Failed: ${failed}`);
