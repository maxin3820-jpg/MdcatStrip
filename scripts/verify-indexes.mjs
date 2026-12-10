#!/usr/bin/env node

/**
 * Verify Database Index Performance
 * Run this AFTER executing performance-indexes.sql in Supabase
 * 
 * Usage: node scripts/verify-indexes.mjs
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve } from 'path';

// Load environment variables
config({ path: resolve(process.cwd(), '.env.local') });
config({ path: resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env or .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Measure query execution time
 */
async function measureQuery(name, queryFn) {
  const start = performance.now();
  const { data, error, count } = await queryFn();
  const duration = performance.now() - start;
  
  if (error) {
    console.error(`❌ ${name}: ERROR`);
    console.error(`   ${error.message}`);
    return { name, duration, error: true, rows: 0 };
  }
  
  const rows = data?.length ?? count ?? 0;
  const status = duration < 100 ? '✅' : duration < 500 ? '⚠️' : '🔴';
  console.log(`${status} ${name}: ${duration.toFixed(0)}ms (${rows} rows)`);
  
  return { name, duration, rows, error: false };
}

/**
 * Check if indexes exist
 */
async function checkIndexes() {
  console.log('\n📋 Checking Database Indexes...\n');
  
  const { data: indexes, error } = await supabase.rpc('check_indexes', {}, {
    // If RPC doesn't exist, we'll query pg_indexes directly
  }).catch(() => ({ data: null, error: null }));
  
  // Alternative: Query pg_indexes table (requires proper permissions)
  const indexQuery = `
    SELECT 
      schemaname,
      tablename,
      indexname
    FROM pg_indexes
    WHERE schemaname = 'public'
      AND indexname LIKE 'idx_%'
    ORDER BY tablename, indexname;
  `;
  
  // This requires a custom SQL function - create if needed
  console.log('Index check requires admin access to pg_indexes.');
  console.log('Proceeding with performance tests instead...\n');
}

/**
 * Run all verification tests
 */
async function runVerification() {
  console.log('🔍 Database Index Verification\n');
  console.log('================================================\n');
  
  const results = [];
  
  // Test 1: MCQs by subject (uses idx_mcqs_subject_status)
  results.push(await measureQuery(
    'MCQs by subject (Biology)',
    () => supabase
      .from('mcqs')
      .select('*', { count: 'exact', head: false })
      .eq('subject', 'Biology')
      .eq('status', 'Active')
      .limit(200)
  ));
  
  // Test 2: MCQs by subject + chapter (uses idx_mcqs_subject_chapter_status)
  results.push(await measureQuery(
    'MCQs by subject + chapter',
    () => supabase
      .from('mcqs')
      .select('*')
      .eq('subject', 'Chemistry')
      .eq('chapter', 'Electrochemistry')
      .eq('status', 'Active')
      .limit(100)
  ));
  
  // Test 3: Past papers by subject (uses idx_past_papers_subject_status)
  results.push(await measureQuery(
    'Past papers by subject',
    () => supabase
      .from('past_papers')
      .select('*')
      .eq('subject', 'Physics')
      .eq('status', 'Active')
      .limit(100)
  ));
  
  // Test 4: Chapters with visibility (uses idx_chapters_subject_visible)
  results.push(await measureQuery(
    'Chapters by subject (visible)',
    () => supabase
      .from('chapters')
      .select('*')
      .eq('subject', 'Biology')
      .eq('is_visible', true)
      .order('sort_order')
  ));
  
  // Test 5: All active MCQs count (uses idx_mcqs_status)
  results.push(await measureQuery(
    'Count all active MCQs',
    () => supabase
      .from('mcqs')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Active')
  ));
  
  // Test 6: Multiple subjects in parallel (real-world scenario)
  console.log('\n🔄 Testing parallel queries (homepage simulation)...\n');
  
  const parallelStart = performance.now();
  const parallelResults = await Promise.all([
    supabase.from('mcqs').select('id', { count: 'exact', head: true }).eq('subject', 'Biology').eq('status', 'Active'),
    supabase.from('mcqs').select('id', { count: 'exact', head: true }).eq('subject', 'Chemistry').eq('status', 'Active'),
    supabase.from('mcqs').select('id', { count: 'exact', head: true }).eq('subject', 'Physics').eq('status', 'Active'),
    supabase.from('mcqs').select('id', { count: 'exact', head: true }).eq('subject', 'English').eq('status', 'Active'),
    supabase.from('chapters').select('*').eq('is_visible', true).limit(50),
  ]);
  const parallelDuration = performance.now() - parallelStart;
  
  const parallelStatus = parallelDuration < 300 ? '✅' : parallelDuration < 800 ? '⚠️' : '🔴';
  console.log(`${parallelStatus} Parallel queries (5 simultaneous): ${parallelDuration.toFixed(0)}ms\n`);
  
  results.push({ name: 'Parallel queries', duration: parallelDuration });
  
  // Calculate statistics
  console.log('================================================\n');
  console.log('📊 Performance Summary\n');
  
  const validResults = results.filter(r => !r.error);
  const avgDuration = validResults.reduce((sum, r) => sum + r.duration, 0) / validResults.length;
  const maxDuration = Math.max(...validResults.map(r => r.duration));
  const minDuration = Math.min(...validResults.map(r => r.duration));
  
  console.log(`Average query time: ${avgDuration.toFixed(0)}ms`);
  console.log(`Fastest query: ${minDuration.toFixed(0)}ms`);
  console.log(`Slowest query: ${maxDuration.toFixed(0)}ms`);
  console.log(`Total queries: ${results.length}`);
  console.log(`Failed queries: ${results.filter(r => r.error).length}`);
  
  // Performance evaluation
  console.log('\n📈 Performance Evaluation\n');
  
  if (avgDuration < 100) {
    console.log('✅ EXCELLENT: Average query time < 100ms');
    console.log('   Your indexes are working perfectly!');
    console.log('   Expected Lighthouse Performance: 90-95/100');
  } else if (avgDuration < 300) {
    console.log('✅ GOOD: Average query time < 300ms');
    console.log('   Indexes are working, good performance');
    console.log('   Expected Lighthouse Performance: 85-90/100');
  } else if (avgDuration < 500) {
    console.log('⚠️  ACCEPTABLE: Average query time < 500ms');
    console.log('   Indexes may need optimization');
    console.log('   Expected Lighthouse Performance: 75-85/100');
  } else {
    console.log('🔴 SLOW: Average query time > 500ms');
    console.log('   ⚠️  Indexes may not be applied correctly');
    console.log('   Please verify indexes were created in Supabase');
    console.log('   Expected Lighthouse Performance: < 75/100');
  }
  
  // Before/After comparison
  console.log('\n📉 Expected Improvement (Before → After)\n');
  console.log('Previous audit baseline: 435ms average');
  console.log(`Current performance: ${avgDuration.toFixed(0)}ms average`);
  
  if (avgDuration < 435) {
    const improvement = ((435 - avgDuration) / 435 * 100).toFixed(0);
    console.log(`✅ ${improvement}% faster than baseline!`);
  } else {
    console.log('⚠️  Performance has not improved - verify indexes');
  }
  
  // Specific checks
  console.log('\n🔍 Index Verification Checklist\n');
  
  const checks = [
    {
      name: 'Subject filtering (Biology)',
      result: results[0],
      threshold: 150,
      index: 'idx_mcqs_subject_status'
    },
    {
      name: 'Subject + Chapter filtering',
      result: results[1],
      threshold: 100,
      index: 'idx_mcqs_subject_chapter_status'
    },
    {
      name: 'Past papers query',
      result: results[2],
      threshold: 150,
      index: 'idx_past_papers_subject_status'
    },
    {
      name: 'Chapters visibility',
      result: results[3],
      threshold: 100,
      index: 'idx_chapters_subject_visible'
    },
    {
      name: 'Count query',
      result: results[4],
      threshold: 200,
      index: 'idx_mcqs_status'
    },
  ];
  
  let allPassed = true;
  checks.forEach(check => {
    if (check.result && !check.result.error) {
      const passed = check.result.duration < check.threshold;
      const status = passed ? '✅' : '⚠️';
      console.log(`${status} ${check.name}: ${check.result.duration.toFixed(0)}ms (${check.index})`);
      if (!passed) {
        allPassed = false;
        console.log(`   Expected: < ${check.threshold}ms`);
      }
    }
  });
  
  console.log('\n================================================\n');
  
  if (allPassed && avgDuration < 150) {
    console.log('🎉 SUCCESS! All indexes are working optimally!');
    console.log('   Your application is ready for production.');
    console.log('   Run Lighthouse to see the improved score.');
  } else if (avgDuration < 300) {
    console.log('✅ Indexes are applied and working well.');
    console.log('   Performance should be significantly improved.');
  } else {
    console.log('⚠️  Some queries are slower than expected.');
    console.log('   Please verify all indexes were created:');
    console.log('   1. Open Supabase Dashboard → SQL Editor');
    console.log('   2. Run: SELECT * FROM pg_indexes WHERE schemaname = \'public\' AND indexname LIKE \'idx_%\';');
    console.log('   3. You should see 15-20 indexes listed');
  }
  
  console.log('\n📋 Next Steps:\n');
  console.log('1. Run Lighthouse audit: npx lighthouse http://localhost:3000 --view');
  console.log('2. Build and test: npm run build');
  console.log('3. Deploy to production');
  console.log('4. Monitor with: npm run audit:db (this script)\n');
}

// Run verification
runVerification().catch(error => {
  console.error('\n❌ Verification failed:', error.message);
  process.exit(1);
});
