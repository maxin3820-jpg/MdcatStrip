#!/usr/bin/env node
/**
 * Performance Audit Script
 * Measures baseline performance across all critical paths
 */

import { createClient } from '@supabase/supabase-js';
import { promises as fs } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Performance measurement utilities
class PerformanceMonitor {
  constructor() {
    this.results = [];
  }

  async measure(name, fn) {
    const start = performance.now();
    let error = null;
    let result = null;

    try {
      result = await fn();
    } catch (e) {
      error = e.message;
    }

    const end = performance.now();
    const duration = end - start;

    this.results.push({
      name,
      duration: Math.round(duration * 100) / 100,
      error,
      timestamp: new Date().toISOString(),
    });

    return { result, duration, error };
  }

  getSummary() {
    return {
      total: this.results.length,
      passed: this.results.filter(r => !r.error).length,
      failed: this.results.filter(r => r.error).length,
      avgDuration: Math.round(
        (this.results.reduce((sum, r) => sum + r.duration, 0) / this.results.length) * 100
      ) / 100,
      results: this.results,
    };
  }
}

// Load environment variables
async function loadEnv() {
  try {
    const envContent = await fs.readFile(join(__dirname, '..', '.env'), 'utf-8');
    const lines = envContent.split('\n');
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        const value = valueParts.join('=').replace(/^["']|["']$/g, '');
        if (key && value && !value.includes('your_') && !value.includes('placeholder')) {
          process.env[key] = value;
        }
      }
    }
  } catch (e) {
    console.warn('Warning: Could not load .env file:', e.message);
  }
}

async function runPerformanceAudit() {
  console.log('🔍 Starting Performance Audit...\n');

  await loadEnv();

  const monitor = new PerformanceMonitor();

  // Check if Supabase credentials exist
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey || 
      supabaseUrl.includes('your_') || supabaseAnonKey.includes('your_')) {
    console.log('⚠️  Supabase credentials not configured - skipping database tests\n');
    
    return {
      baseline: 'NOT_MEASURED',
      reason: 'Missing Supabase credentials',
      recommendation: 'Configure .env with real Supabase credentials to run full audit',
    };
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  console.log('📊 DATABASE PERFORMANCE\n');

  // 1. Test: Count queries (should be fast with indexes)
  await monitor.measure('Count: mcqs table', async () => {
    const { count, error } = await supabase
      .from('mcqs')
      .select('*', { count: 'exact', head: true });
    if (error) throw error;
    return count;
  });

  await monitor.measure('Count: past_papers table', async () => {
    const { count, error } = await supabase
      .from('past_papers')
      .select('*', { count: 'exact', head: true });
    if (error) throw error;
    return count;
  });

  await monitor.measure('Count: profiles table', async () => {
    const { count, error } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });
    if (error) throw error;
    return count;
  });

  // 2. Test: Filtered queries (most common operations)
  await monitor.measure('Query: Filter mcqs by subject (Chemistry)', async () => {
    const { data, error } = await supabase
      .from('mcqs')
      .select('mcq_id, question, option_a, option_b, option_c, option_d, correct_answer')
      .ilike('subject', 'Chemistry')
      .eq('status', 'Active')
      .limit(500);
    if (error) throw error;
    return data?.length;
  });

  await monitor.measure('Query: Filter past_papers by subject (Biology)', async () => {
    const { data, error } = await supabase
      .from('past_papers')
      .select('mcq_id, question, option_a, option_b, option_c, option_d, correct_answer')
      .ilike('subject', 'Biology')
      .eq('status', 'Active')
      .limit(300);
    if (error) throw error;
    return data?.length;
  });

  // 3. Test: Chapter-specific queries
  await monitor.measure('Query: Filter by subject AND chapter', async () => {
    const { data, error } = await supabase
      .from('past_papers')
      .select('mcq_id, question, option_a, option_b, option_c, option_d, correct_answer')
      .ilike('subject', 'Chemistry')
      .ilike('chapter', 'Electrochemistry')
      .eq('status', 'Active')
      .limit(100);
    if (error) throw error;
    return data?.length;
  });

  // 4. Test: Complex admin queries (multiple parallel queries)
  await monitor.measure('Query: Admin dashboard stats (6 parallel)', async () => {
    const start = performance.now();
    
    const [
      students,
      mcqs,
      pastPapers,
      complaints,
      plans,
      recentUsers
    ] = await Promise.all([
      supabase.from('admin_users').select('*', { count: 'exact', head: true }),
      supabase.from('mcqs').select('*', { count: 'exact', head: true }),
      supabase.from('past_papers').select('*', { count: 'exact', head: true }),
      supabase.from('complaints').select('*', { count: 'exact', head: true }),
      supabase.from('pricing_plans').select('*', { count: 'exact', head: true }),
      supabase.from('admin_users').select('id, full_name, email').limit(5),
    ]);

    return performance.now() - start;
  });

  // 5. Test: Payment request queries (with time filters)
  await monitor.measure('Query: Payment requests last 24h', async () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString();
    const { data, error } = await supabase
      .from('payment_requests')
      .select('id, created_at, status')
      .gte('created_at', yesterday);
    if (error && error.code !== 'PGRST116') throw error; // Ignore "table not found"
    return data?.length ?? 0;
  });

  // 6. Test: Chapters registry query
  await monitor.measure('Query: Chapters registry with sorting', async () => {
    const { data, error } = await supabase
      .from('chapters')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true });
    if (error && error.code !== 'PGRST116') throw error;
    return data?.length ?? 0;
  });

  // 7. Test: Large result set (potential bottleneck)
  await monitor.measure('Query: Large result set (1000 rows)', async () => {
    const { data, error } = await supabase
      .from('past_papers')
      .select('mcq_id, question')
      .limit(1000);
    if (error) throw error;
    return data?.length;
  });

  console.log('\n✅ Audit Complete\n');

  const summary = monitor.getSummary();
  
  // Analyze results
  const bottlenecks = summary.results
    .filter(r => !r.error && r.duration > 100) // Queries over 100ms
    .sort((a, b) => b.duration - a.duration);

  return {
    summary,
    bottlenecks,
    recommendations: analyzeBottlenecks(summary.results),
  };
}

function analyzeBottlenecks(results) {
  const recommendations = [];

  results.forEach(result => {
    if (result.error) {
      recommendations.push({
        severity: 'ERROR',
        query: result.name,
        issue: result.error,
        fix: 'Check if table exists and has proper permissions',
      });
      return;
    }

    if (result.duration > 500) {
      recommendations.push({
        severity: 'CRITICAL',
        query: result.name,
        duration: `${result.duration}ms`,
        issue: 'Query takes over 500ms',
        fix: 'Add database index or optimize query',
      });
    } else if (result.duration > 200) {
      recommendations.push({
        severity: 'HIGH',
        query: result.name,
        duration: `${result.duration}ms`,
        issue: 'Query takes over 200ms',
        fix: 'Consider adding index or caching',
      });
    } else if (result.duration > 100) {
      recommendations.push({
        severity: 'MEDIUM',
        query: result.name,
        duration: `${result.duration}ms`,
        issue: 'Query could be faster',
        fix: 'Review query pattern and indexes',
      });
    }
  });

  return recommendations;
}

// Run audit and output results
runPerformanceAudit()
  .then(results => {
    console.log('═══════════════════════════════════════════════════');
    console.log('📊 PERFORMANCE AUDIT RESULTS');
    console.log('═══════════════════════════════════════════════════\n');

    if (results.baseline === 'NOT_MEASURED') {
      console.log(`⚠️  ${results.reason}`);
      console.log(`💡 ${results.recommendation}\n`);
      return;
    }

    const { summary, bottlenecks, recommendations } = results;

    console.log(`Total Tests: ${summary.total}`);
    console.log(`Passed: ${summary.passed}`);
    console.log(`Failed: ${summary.failed}`);
    console.log(`Average Duration: ${summary.avgDuration}ms\n`);

    if (bottlenecks.length > 0) {
      console.log('🐢 SLOWEST QUERIES:\n');
      bottlenecks.slice(0, 5).forEach((b, i) => {
        console.log(`${i + 1}. ${b.name}`);
        console.log(`   Duration: ${b.duration}ms`);
      });
      console.log('');
    }

    if (recommendations.length > 0) {
      console.log('💡 RECOMMENDATIONS:\n');
      
      const critical = recommendations.filter(r => r.severity === 'CRITICAL');
      const high = recommendations.filter(r => r.severity === 'HIGH');
      const medium = recommendations.filter(r => r.severity === 'MEDIUM');
      const errors = recommendations.filter(r => r.severity === 'ERROR');

      if (errors.length > 0) {
        console.log(`🔴 ERRORS (${errors.length}):`);
        errors.forEach(r => {
          console.log(`   ${r.query}`);
          console.log(`   Issue: ${r.issue}`);
          console.log(`   Fix: ${r.fix}\n`);
        });
      }

      if (critical.length > 0) {
        console.log(`🔴 CRITICAL (${critical.length}):`);
        critical.forEach(r => {
          console.log(`   ${r.query} - ${r.duration}`);
          console.log(`   Fix: ${r.fix}\n`);
        });
      }

      if (high.length > 0) {
        console.log(`🟡 HIGH (${high.length}):`);
        high.forEach(r => {
          console.log(`   ${r.query} - ${r.duration}`);
          console.log(`   Fix: ${r.fix}\n`);
        });
      }

      if (medium.length > 0) {
        console.log(`🟢 MEDIUM (${medium.length}):`);
        medium.forEach(r => {
          console.log(`   ${r.query} - ${r.duration}\n`);
        });
      }
    } else {
      console.log('✅ No performance issues detected!\n');
    }

    // Save detailed results
    const outputPath = join(__dirname, 'performance-results.json');
    fs.writeFile(outputPath, JSON.stringify(results, null, 2))
      .then(() => console.log(`📄 Detailed results saved to: ${outputPath}\n`));
  })
  .catch(err => {
    console.error('❌ Audit failed:', err);
    process.exit(1);
  });
