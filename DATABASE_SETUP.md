# 🗄️ Database Setup & Troubleshooting

## Running Performance Indexes

### ✅ Correct Way to Run SQL

1. Open Supabase Dashboard → SQL Editor
2. Copy **entire contents** of `scripts/performance-indexes.sql`
3. Paste into SQL Editor
4. Click "Run" button
5. Wait for completion (should take 2-5 seconds)

### Expected Output:
```
✅ Performance indexes created successfully!
Indexes provide 10-50x speedup on WHERE clauses
Run this again if you add quiz_attempts or quiz_answers tables later
```

---

## 🔧 Troubleshooting Common Errors

### Error: "column does not exist"

**Problem:** Some tables/columns don't exist in your database yet.

**Solution:** The updated SQL file (v2) handles this automatically with conditional checks.

**Tables that may not exist:**
- `quiz_attempts` - Only created when users complete quizzes
- `quiz_answers` - Only created when users complete quizzes
- `profiles` - May have different schema

**What to do:**
1. Use the updated `scripts/performance-indexes.sql` (already fixed)
2. Re-run the SQL - it will only create indexes for tables that exist
3. Run again later after quiz tables are created

---

### Error: "cannot create index on relation"

**Problem:** Trying to create index on a VIEW instead of a table.

**Example:** `admin_users` is often a VIEW, not a table.

**Solution:**
1. The updated SQL (v3) now checks if relation is a table or view
2. Only creates indexes on tables (views use underlying table indexes)
3. This is normal and expected behavior

**What's a VIEW?**
- A VIEW is a saved query, not an actual table
- Views cannot be indexed directly
- Views inherit indexes from their source tables
- Example: `admin_users` view might pull from `auth.users` table

**No action needed** - The SQL handles this automatically!

---

### Error: "permission denied"

**Problem:** You're not running SQL as database owner.

**Solution:**
1. Make sure you're logged into Supabase Dashboard
2. Use the SQL Editor (not psql or external tool)
3. You should have full permissions in your own project

---

### Error: "syntax error"

**Problem:** SQL was not copied completely or got corrupted.

**Solution:**
1. Copy **entire file** again from `scripts/performance-indexes.sql`
2. Make sure no characters were lost
3. Paste in one go, don't edit

---

## 🎯 Verify Indexes Were Created

After running the SQL, verify indexes exist:

```sql
-- Check indexes on mcqs table
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE tablename = 'mcqs' 
AND schemaname = 'public';

-- Should see:
-- idx_mcqs_subject_status
-- idx_mcqs_subject_chapter_status
-- idx_mcqs_chapter
-- idx_mcqs_status
```

---

## 📊 Testing Index Performance

### Before Indexes:
```sql
EXPLAIN ANALYZE
SELECT * FROM mcqs 
WHERE subject = 'Biology' 
AND status = 'Active';

-- Expected: Seq Scan (slow - scans all rows)
-- Time: 50-200ms on 10k rows
```

### After Indexes:
```sql
EXPLAIN ANALYZE
SELECT * FROM mcqs 
WHERE subject = 'Biology' 
AND status = 'Active';

-- Expected: Index Scan (fast - uses index)
-- Time: 5-20ms on 10k rows (10x faster!)
```

---

## 🔄 Re-Running Indexes

Safe to re-run anytime:
- Uses `IF NOT EXISTS` - won't create duplicates
- Harmless to run multiple times
- Useful after schema changes

```bash
# When to re-run:
✅ After adding quiz_attempts table
✅ After adding quiz_answers table
✅ After major database schema changes
✅ When queries are slow (re-analyze tables)
```

---

## 🚨 If Indexes Don't Help

### 1. Check Query Plan
```sql
EXPLAIN ANALYZE [your slow query];
```

Look for:
- ❌ "Seq Scan" (bad - scanning all rows)
- ✅ "Index Scan" (good - using index)

### 2. Run ANALYZE
```sql
ANALYZE mcqs;
ANALYZE past_papers;
```

This updates table statistics for better query planning.

### 3. Check Query Filters
Indexes work best when:
- ✅ Filtering on indexed columns (subject, status, chapter)
- ✅ Using = or IN operators
- ❌ Using LIKE with leading wildcard (%term)
- ❌ Using functions on indexed columns (LOWER(subject))

---

## 📋 Complete Index List

### MCQs Table:
- `idx_mcqs_subject_status` - For subject + status filters
- `idx_mcqs_subject_chapter_status` - For subject + chapter + status
- `idx_mcqs_chapter` - For chapter queries (Active only)
- `idx_mcqs_status` - For status filtering

### Past Papers Table:
- `idx_past_papers_subject_status`
- `idx_past_papers_subject_chapter_status`
- `idx_past_papers_chapter`
- `idx_past_papers_status`

### Chapters Table:
- `idx_chapters_subject_visible` - For chapter listings
- `idx_chapters_visible` - For is_visible filtering

### Admin Users Table:
- `idx_admin_users_created` - For recent users sorting
- `idx_admin_users_email_confirmed` - For confirmed users
- `idx_admin_users_university` - For university filtering

### Quiz Tables (if exist):
- `idx_quiz_attempts_user_completed` - User's quiz history
- `idx_quiz_attempts_subject` - Subject filtering
- `idx_quiz_answers_attempt_id` - Join with attempts

### Paper Sets Table:
- `idx_paper_sets_active` - Active papers with sorting

---

## 🎓 Understanding Index Performance

### Without Index:
```
Query: SELECT * FROM mcqs WHERE subject = 'Biology'
Method: Seq Scan (scans ALL 10,000 rows)
Time: 150ms
```

### With Index:
```
Query: SELECT * FROM mcqs WHERE subject = 'Biology'  
Method: Index Scan (looks up index, finds ~1,800 rows)
Time: 15ms (10x faster!)
```

### Impact:
- **10-50x faster** on WHERE clauses
- **Essential** for tables with 1000+ rows
- **Dramatic** improvement on chapter listings

---

## ✅ Success Checklist

After running SQL, verify:

- [ ] No error messages
- [ ] Saw success message
- [ ] Query times improved (<100ms)
- [ ] Chapter-wise page loads fast
- [ ] Practice pages load fast
- [ ] No "Seq Scan" in EXPLAIN ANALYZE

---

## 🆘 Still Having Issues?

### Check Supabase Dashboard:
1. Database → Performance
2. Look for slow queries
3. Check if indexes are being used

### Common Causes of Slow Queries:
1. ❌ Indexes not installed
2. ❌ Query not using indexed columns
3. ❌ Table stats outdated (run ANALYZE)
4. ❌ Fetching too many rows (add .limit())

---

## 📞 Quick Reference

```sql
-- List all indexes
SELECT * FROM pg_indexes WHERE schemaname = 'public';

-- Check specific table indexes
SELECT * FROM pg_indexes WHERE tablename = 'mcqs';

-- Analyze a table
ANALYZE mcqs;

-- See query plan
EXPLAIN ANALYZE SELECT * FROM mcqs WHERE subject = 'Biology';

-- Drop an index (if needed)
DROP INDEX IF EXISTS idx_mcqs_subject_status;
```

---

**🎉 Once indexes are installed, your queries will be 10-50x faster!**

Re-run verification script to confirm:
```bash
node scripts/verify-optimizations.mjs
```
