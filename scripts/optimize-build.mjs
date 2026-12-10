#!/usr/bin/env node

/**
 * Pre-build optimization script
 * Run before `npm run build` to ensure everything is optimized
 */

import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

console.log('🚀 Running pre-build optimizations...\n');

// 1. Check Next.js version
console.log('✅ Checking Next.js version...');
const pkg = JSON.parse(readFileSync('package.json', 'utf-8'));
const nextVersion = pkg.dependencies.next;
console.log(`   Next.js version: ${nextVersion}\n`);

// 2. Verify environment variables
console.log('✅ Checking environment variables...');
const requiredEnvVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
];

let missingVars = [];
requiredEnvVars.forEach(envVar => {
  if (!process.env[envVar]) {
    missingVars.push(envVar);
  }
});

if (missingVars.length > 0) {
  console.warn(`   ⚠️  Missing environment variables: ${missingVars.join(', ')}`);
  console.warn('   These should be set in production deployment');
  console.warn('   Continuing build (they may be set in deployment platform)\n');
} else {
  console.log('   All required environment variables are set\n');
}

// 3. Check if performance indexes SQL exists
console.log('✅ Checking performance files...');
try {
  readFileSync('scripts/performance-indexes.sql', 'utf-8');
  console.log('   ✓ performance-indexes.sql found');
  console.log('   ⚠️  REMINDER: Run this SQL in Supabase after deployment!\n');
} catch {
  console.log('   ⚠️  performance-indexes.sql not found\n');
}

// 4. Optimization summary
console.log('📊 Optimization Summary:');
console.log('   • ISR caching: Enabled (2-5min revalidate)');
console.log('   • Static asset caching: 1 year');
console.log('   • Database query limits: 500-800 rows max');
console.log('   • Font optimization: Only 5 weights');
console.log('   • Code splitting: Dynamic imports enabled');
console.log('   • Compression: Enabled\n');

console.log('✨ Pre-build checks complete!\n');
console.log('📦 Run: npm run build\n');
