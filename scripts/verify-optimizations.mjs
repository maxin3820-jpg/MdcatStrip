#!/usr/bin/env node

/**
 * Verify all performance optimizations are applied correctly
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

console.log('🔍 Verifying Performance Optimizations...\n');

let passed = 0;
let failed = 0;

function check(name, condition, fix = '') {
  if (condition) {
    console.log(`✅ ${name}`);
    passed++;
  } else {
    console.log(`❌ ${name}`);
    if (fix) console.log(`   Fix: ${fix}\n`);
    failed++;
  }
}

// 1. Check database indexes SQL exists
check(
  'Database indexes SQL file exists',
  existsSync('scripts/performance-indexes.sql'),
  'Create scripts/performance-indexes.sql with database indexes'
);

// 2. Check singleton client exists
const clientPath = 'src/lib/supabase/client.ts';
if (existsSync(clientPath)) {
  const clientContent = readFileSync(clientPath, 'utf-8');
  check(
    'Singleton Supabase client implemented',
    clientContent.includes('let client:') && clientContent.includes('export function getSupabaseBrowserClient'),
    'Implement singleton pattern in src/lib/supabase/client.ts'
  );
} else {
  check('Singleton Supabase client implemented', false, 'Create src/lib/supabase/client.ts');
}

// 3. Check for cache conflicts (force-dynamic + revalidate)
const pagesWithConflicts = [
  'src/app/page.tsx',
  'src/app/pricing/page.tsx',
  'src/app/past-papers/page.tsx',
];

pagesWithConflicts.forEach(page => {
  if (existsSync(page)) {
    const content = readFileSync(page, 'utf-8');
    const hasForceDynamic = content.includes('export const dynamic = "force-dynamic"');
    const hasRevalidate = content.includes('export const revalidate =');
    check(
      `No cache conflict in ${page}`,
      !(hasForceDynamic && hasRevalidate),
      `Remove 'force-dynamic' or 'revalidate' from ${page}`
    );
  }
});

// 4. Check pricing functions use revalidate not no-store
const pricingLibPath = 'src/lib/pricing.ts';
if (existsSync(pricingLibPath)) {
  const content = readFileSync(pricingLibPath, 'utf-8');
  check(
    'Pricing functions use revalidate (not no-store)',
    !content.includes('cache: "no-store"') && content.includes('next: { revalidate'),
    'Change cache: "no-store" to next: { revalidate } in src/lib/pricing.ts'
  );
}

// 5. Check Next.js config optimizations
const configPath = 'next.config.mjs';
if (existsSync(configPath)) {
  const content = readFileSync(configPath, 'utf-8');
  check('Next.js compression enabled', content.includes('compress: true'));
  check('React Strict Mode enabled', content.includes('reactStrictMode: true'));
  // Note: swcMinify and ppr are now default in Next.js 15+, no need to check
}

// 6. Check query limits in key pages
const pagesWithLimits = [
  { file: 'src/app/practice/[subject]/page.tsx', maxLimit: 1000 },
  { file: 'src/app/chapter-wise/[subject]/[chapter]/page.tsx', maxLimit: 1000 },
  { file: 'src/app/admin/questions/page.tsx', maxLimit: 2000 },
  { file: 'src/app/admin/students/page.tsx', maxLimit: 1000 },
];

pagesWithLimits.forEach(({ file, maxLimit }) => {
  if (existsSync(file)) {
    const content = readFileSync(file, 'utf-8');
    // Check if .limit() is used
    const hasLimit = content.includes('.limit(');
    // Check if any limit exceeds max
    const limitMatches = content.match(/\.limit\((\d+)\)/g);
    let allLimitsOk = true;
    if (limitMatches) {
      limitMatches.forEach(match => {
        const num = parseInt(match.match(/\d+/)[0]);
        if (num > maxLimit) allLimitsOk = false;
      });
    }
    check(
      `Query limits applied in ${file}`,
      hasLimit && allLimitsOk,
      `Add .limit() calls or reduce limits in ${file}`
    );
  }
});

// 7. Check for client-side auth checks that should be server-side
const heroCTAPath = 'src/components/home/hero-cta.tsx';
if (existsSync(heroCTAPath)) {
  const content = readFileSync(heroCTAPath, 'utf-8');
  check(
    'HeroCTA receives auth status as prop (no client fetch)',
    !content.includes('useEffect') && content.includes('isLoggedIn: boolean'),
    'Pass auth status from server instead of fetching on client'
  );
}

// 8. Check documentation exists
const docs = [
  'PERFORMANCE.md',
  'DEPLOYMENT.md',
  'QUICK_DEPLOY_CHECKLIST.md',
];

docs.forEach(doc => {
  check(`Documentation: ${doc} exists`, existsSync(doc));
});

// 9. Check proxy exists (Next.js 15+ uses proxy.ts not middleware.ts)
check(
  'Security proxy exists',
  existsSync('src/proxy.ts'),
  'Create src/proxy.ts (Next.js 15+ convention, replaces middleware.ts)'
);

// 10. Check Web Vitals monitoring
check('Web Vitals monitoring component exists', existsSync('src/components/web-vitals.tsx'));

// Summary
console.log('\n' + '='.repeat(50));
console.log(`✅ Passed: ${passed}`);
console.log(`❌ Failed: ${failed}`);
console.log('='.repeat(50) + '\n');

if (failed === 0) {
  console.log('🎉 All optimizations verified! Ready to deploy.\n');
  process.exit(0);
} else {
  console.log(`⚠️  ${failed} check(s) failed. Fix issues above before deploying.\n`);
  process.exit(1);
}
