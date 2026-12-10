#!/usr/bin/env node
/**
 * Frontend Performance Audit
 * Analyzes bundle size, component complexity, and rendering patterns
 */

import { promises as fs } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readdir } from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

const findings = {
  bundleSize: {},
  componentComplexity: [],
  renderingIssues: [],
  unusedDependencies: [],
  recommendations: [],
};

// Helper function to recursively get all files
async function getAllFiles(dir) {
  const files = [];
  const entries = await readdir(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await getAllFiles(fullPath));
    } else {
      files.push(fullPath);
    }
  }
  
  return files;
}

console.log('🔍 Starting Frontend Performance Audit...\n');

// 1. Analyze bundle size from .next folder
async function analyzeBundleSize() {
  console.log('📦 Analyzing Bundle Size...\n');

  try {
    const buildManifest = join(rootDir, '.next/build-manifest.json');
    const content = await fs.readFile(buildManifest, 'utf-8');
    const manifest = JSON.parse(content);

    findings.bundleSize.pages = Object.keys(manifest.pages || {}).length;
    findings.bundleSize.appDir = manifest.ampDevFiles ? manifest.ampDevFiles.length : 0;

    console.log(`   Pages: ${findings.bundleSize.pages}`);
    console.log(`   App Routes: ${findings.bundleSize.appDir}`);
  } catch (e) {
    console.log('   ⚠️  Build not found - run `npm run build` first\n');
  }

  // Check static folder sizes
  try {
    const staticFiles = await getAllFiles(join(rootDir, 'public'));
    let totalSize = 0;
    let largeFiles = [];

    for (const file of staticFiles) {
      const stats = await fs.stat(file);
      totalSize += stats.size;
      
      if (stats.size > 100000) { // > 100KB
        largeFiles.push({
          path: file.replace(rootDir + '\\', '').replace(/\\/g, '/'),
          size: Math.round(stats.size / 1024) + 'KB',
        });
      }
    }

    findings.bundleSize.staticAssets = {
      count: staticFiles.length,
      totalSize: Math.round(totalSize / 1024) + 'KB',
      largeFiles,
    };

    console.log(`   Static Assets: ${staticFiles.length} files (${Math.round(totalSize / 1024)}KB)`);
    
    if (largeFiles.length > 0) {
      console.log(`   ⚠️  Large files detected:`);
      largeFiles.forEach(f => console.log(`      ${f.path} - ${f.size}`));
    }
  } catch (e) {
    console.log(`   Error analyzing static files: ${e.message}`);
  }

  console.log('');
}

// 2. Analyze component complexity
async function analyzeComponents() {
  console.log('🧩 Analyzing Component Complexity...\n');

  const componentFiles = (await getAllFiles(join(rootDir, 'src')))
    .filter(f => f.endsWith('.tsx') || f.endsWith('.jsx'));

  for (const file of componentFiles) {
    const content = await fs.readFile(file, 'utf-8');
    const lines = content.split('\n').length;
    const useState = (content.match(/useState/g) || []).length;
    const useEffect = (content.match(/useEffect/g) || []).length;
    const useMemo = (content.match(/useMemo/g) || []).length;
    const useCallback = (content.match(/useCallback/g) || []).length;
    const hasUseClient = content.includes('"use client"');

    const complexity = useState + useEffect * 2 + useMemo + useCallback;

    if (complexity > 10 || lines > 300) {
      findings.componentComplexity.push({
        file: file.replace(rootDir + '\\', '').replace(/\\/g, '/'),
        lines,
        complexity,
        hooks: { useState, useEffect, useMemo, useCallback },
        isClient: hasUseClient,
      });
    }

    // Check for missing React.memo on client components with complex props
    if (hasUseClient && useState > 3 && !content.includes('React.memo') && !content.includes('useMemo')) {
      findings.renderingIssues.push({
        file: file.replace(rootDir + '\\', '').replace(/\\/g, '/'),
        issue: 'Missing React.memo optimization',
        severity: 'MEDIUM',
        impact: 'May cause unnecessary re-renders',
      });
    }

    // Check for inline function definitions in JSX
    const inlineFunctions = (content.match(/\s+\w+={.*?=>.*?}/g) || []).length;
    if (inlineFunctions > 5) {
      findings.renderingIssues.push({
        file: file.replace(rootDir + '\\', '').replace(/\\/g, '/'),
        issue: `${inlineFunctions} inline functions in JSX`,
        severity: 'LOW',
        impact: 'May cause child component re-renders',
      });
    }
  }

  // Sort by complexity
  findings.componentComplexity.sort((a, b) => b.complexity - a.complexity);

  console.log(`   Analyzed: ${componentFiles.length} components`);
  console.log(`   Complex: ${findings.componentComplexity.length}\n`);

  if (findings.componentComplexity.length > 0) {
    console.log('   Most Complex Components:');
    findings.componentComplexity.slice(0, 5).forEach(c => {
      console.log(`      ${c.file}`);
      console.log(`      Lines: ${c.lines}, Complexity: ${c.complexity}, Hooks: ${JSON.stringify(c.hooks)}`);
    });
    console.log('');
  }
}

// 3. Check for performance anti-patterns
async function checkAntiPatterns() {
  console.log('⚠️  Checking for Anti-patterns...\n');

  const allFiles = (await getAllFiles(join(rootDir, 'src')))
    .filter(f => f.endsWith('.ts') || f.endsWith('.tsx') || f.endsWith('.js') || f.endsWith('.jsx'));

  for (const file of allFiles) {
    const content = await fs.readFile(file, 'utf-8');

    // Check for force-dynamic overuse
    if (content.includes('export const dynamic = "force-dynamic"')) {
      findings.renderingIssues.push({
        file: file.replace(rootDir + '\\', '').replace(/\\/g, '/'),
        issue: 'Using force-dynamic (disables caching)',
        severity: 'HIGH',
        impact: 'Every request hits database/server',
        fix: 'Use revalidate instead',
      });
    }

    // Check for missing "use server" in server actions
    if (file.includes('actions.ts') && !content.includes('"use server"')) {
      findings.renderingIssues.push({
        file: file.replace(rootDir + '\\', '').replace(/\\/g, '/'),
        issue: 'Server action missing "use server" directive',
        severity: 'CRITICAL',
        impact: 'May execute on client, exposing server logic',
      });
    }

    // Check for large data fetching without streaming
    if (content.includes('.limit(500)') || content.includes('.limit(1000)')) {
      findings.renderingIssues.push({
        file: file.replace(rootDir + '\\', '').replace(/\\/g, '/'),
        issue: 'Large data fetch without pagination',
        severity: 'MEDIUM',
        impact: 'Slow page load, large payload',
      });
    }

    // Check for missing key props in map
    const mapWithoutKey = content.match(/\.map\([^)]+\)\s*=>\s*</g);
    if (mapWithoutKey && !content.includes('key=')) {
      findings.renderingIssues.push({
        file: file.replace(rootDir + '\\', '').replace(/\\/g, '/'),
        issue: 'Potential missing key prop in .map()',
        severity: 'LOW',
        impact: 'React reconciliation performance',
      });
    }
  }

  console.log(`   Checked: ${allFiles.length} files`);
  console.log(`   Issues Found: ${findings.renderingIssues.length}\n`);
}

// 4. Analyze package.json for unused/large dependencies
async function analyzeDependencies() {
  console.log('📚 Analyzing Dependencies...\n');

  const packageJson = JSON.parse(
    await fs.readFile(join(rootDir, 'package.json'), 'utf-8')
  );

  const deps = Object.keys(packageJson.dependencies || {});
  
  // Check for large libraries
  const heavyLibraries = [
    { name: 'moment', size: '232KB', alternative: 'date-fns (11KB)' },
    { name: 'lodash', size: '71KB', alternative: 'lodash-es with tree-shaking' },
    { name: 'axios', size: '13KB', alternative: 'native fetch' },
  ];

  for (const lib of heavyLibraries) {
    if (deps.includes(lib.name)) {
      findings.unusedDependencies.push({
        package: lib.name,
        size: lib.size,
        alternative: lib.alternative,
        severity: 'MEDIUM',
      });
    }
  }

  console.log(`   Total Dependencies: ${deps.length}`);
  console.log(`   Heavy Libraries: ${findings.unusedDependencies.length}\n`);
}

// 5. Generate recommendations
function generateRecommendations() {
  console.log('💡 Generating Recommendations...\n');

  // Database recommendations
  const dbIssues = findings.renderingIssues.filter(i => 
    i.file.includes('actions.ts') || i.file.includes('page.tsx')
  );

  if (dbIssues.length > 0) {
    findings.recommendations.push({
      priority: 'HIGH',
      category: 'Database',
      title: 'Add database indexes',
      description: 'Run scripts/performance-indexes.sql to speed up queries by 10-50x',
      impact: 'High - affects all data-heavy pages',
    });
  }

  // Bundle size recommendations
  if (findings.bundleSize.staticAssets?.largeFiles?.length > 0) {
    findings.recommendations.push({
      priority: 'MEDIUM',
      category: 'Bundle Size',
      title: 'Optimize large static assets',
      description: 'Compress images, consider WebP format, use next/image',
      impact: 'Medium - affects initial page load',
    });
  }

  // Component complexity
  if (findings.componentComplexity.length > 5) {
    findings.recommendations.push({
      priority: 'MEDIUM',
      category: 'Components',
      title: 'Refactor complex components',
      description: 'Split large components, add React.memo, use useMemo/useCallback',
      impact: 'Medium - affects re-render performance',
    });
  }

  // Anti-patterns
  const forceDynamic = findings.renderingIssues.filter(i => 
    i.issue.includes('force-dynamic')
  );
  if (forceDynamic.length > 0) {
    findings.recommendations.push({
      priority: 'HIGH',
      category: 'Caching',
      title: 'Replace force-dynamic with revalidate',
      description: `Found ${forceDynamic.length} pages disabling cache - use time-based revalidation instead`,
      impact: 'High - every request hits server unnecessarily',
    });
  }

  console.log(`   Generated: ${findings.recommendations.length} recommendations\n`);
}

// Run all audits
async function runAudit() {
  await analyzeBundleSize();
  await analyzeComponents();
  await checkAntiPatterns();
  await analyzeDependencies();
  generateRecommendations();

  // Output results
  console.log('═══════════════════════════════════════════════════');
  console.log('📊 FRONTEND PERFORMANCE AUDIT RESULTS');
  console.log('═══════════════════════════════════════════════════\n');

  console.log('🔴 CRITICAL ISSUES:\n');
  const critical = findings.renderingIssues.filter(i => i.severity === 'CRITICAL');
  if (critical.length === 0) {
    console.log('   ✅ None found\n');
  } else {
    critical.forEach(i => {
      console.log(`   ${i.file}`);
      console.log(`   Issue: ${i.issue}`);
      console.log(`   Impact: ${i.impact}\n`);
    });
  }

  console.log('🟡 HIGH PRIORITY ISSUES:\n');
  const high = findings.renderingIssues.filter(i => i.severity === 'HIGH');
  if (high.length === 0) {
    console.log('   ✅ None found\n');
  } else {
    high.forEach(i => {
      console.log(`   ${i.file}`);
      console.log(`   Issue: ${i.issue}`);
      if (i.fix) console.log(`   Fix: ${i.fix}`);
      console.log('');
    });
  }

  console.log('💡 TOP RECOMMENDATIONS:\n');
  findings.recommendations
    .sort((a, b) => {
      const priority = { HIGH: 0, MEDIUM: 1, LOW: 2 };
      return priority[a.priority] - priority[b.priority];
    })
    .forEach(r => {
      console.log(`   [${r.priority}] ${r.title}`);
      console.log(`   Category: ${r.category}`);
      console.log(`   ${r.description}`);
      console.log(`   Impact: ${r.impact}\n`);
    });

  // Save detailed results
  const outputPath = join(__dirname, 'frontend-performance-results.json');
  await fs.writeFile(outputPath, JSON.stringify(findings, null, 2));
  console.log(`📄 Detailed results saved to: ${outputPath}\n`);
}

runAudit().catch(err => {
  console.error('❌ Audit failed:', err);
  process.exit(1);
});
