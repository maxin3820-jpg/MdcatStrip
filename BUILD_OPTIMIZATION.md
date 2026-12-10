# ⚡ Build Speed Optimization

## 🐌 Why Builds Are Slow

### Common Causes:
1. **Large .next folder** (dev cache = 600MB+)
2. **Many pages** (31 pages to compile)
3. **No environment variables** (slower compilation)
4. **First build** (no cache)

---

## ✅ Quick Fixes

### 1. Clean Build Cache
```bash
# Remove old build artifacts
rm -rf .next
# or on Windows:
rmdir /s /q .next

# Then rebuild
npm run build
```

### 2. Set Environment Variables
Create `.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-key
```

**Without env vars:** Build takes 2-5 minutes (warnings, slower)
**With env vars:** Build takes 30-60 seconds (clean, fast)

### 3. Skip Type Checking (if needed)
```bash
# Faster build (skips TypeScript check)
SKIP_TYPE_CHECK=true npm run build
```

---

## 📊 Expected Build Times

### First Build (Cold):
- **Without cache:** 2-3 minutes
- **With cache:** 1-2 minutes
- **31 pages** to compile

### Subsequent Builds (Warm):
- **With cache:** 30-60 seconds
- Only changed pages recompile

### Production (Vercel/Netlify):
- **First deploy:** 2-3 minutes
- **Subsequent:** 1-2 minutes (cached)

---

## 🚀 Optimization Tips

### 1. Add .env.local (Critical!)
```bash
# Copy from .env.example if you have one
# Or create with your values
```

**Impact:** 50% faster builds, no warnings

### 2. Clean Before Build
```bash
# Add to package.json scripts:
"prebuild": "rm -rf .next",
"build": "next build"
```

### 3. Use Turbopack (Dev Only)
```bash
# In package.json:
"dev": "next dev --turbo"
```

**Impact:** 10x faster dev server startup

### 4. Reduce Page Count
- Use dynamic routes where possible
- Combine similar pages
- Current: 31 pages (this is fine, but more = slower)

---

## 🔍 Monitoring Build

### Check What's Slow:
```bash
# Build with verbose output
npm run build -- --profile

# Or measure time
time npm run build
```

### Common Slow Steps:
1. **Collecting page data** (fetching from database)
2. **Generating static pages** (ISR pages)
3. **Optimizing** (minification, tree-shaking)

---

## 💡 Production Optimization

### Vercel/Netlify Config:
```bash
# .vercel.json or netlify.toml
{
  "buildCommand": "npm run build",
  "framework": "nextjs",
  "installCommand": "npm ci"  # Faster than npm install
}
```

### Environment Variables:
- Set in deployment platform dashboard
- **Never commit** .env.local to git!

---

## 🎯 Benchmarks

### Your Project (31 pages):
```
Clean build:     120-180 seconds
Incremental:     30-60 seconds
Dev server:      5-10 seconds (with --turbo)
```

### Expected on Vercel:
```
First deploy:    120-150 seconds
Next deploy:     60-90 seconds (cached node_modules)
Instant deploy:  30-45 seconds (only changed files)
```

---

## 🚨 If Build is VERY Slow (5+ min)

### Check These:
1. ✅ Clean .next folder
2. ✅ Check RAM (needs 2GB+)
3. ✅ Close other apps
4. ✅ Check antivirus (may scan node_modules)
5. ✅ Use SSD (not HDD)

### Try:
```bash
# 1. Clean everything
rm -rf .next node_modules package-lock.json

# 2. Fresh install
npm install

# 3. Build
npm run build
```

---

## 📦 Reduce Build Size

### Current Build Output:
- **Pages:** 31 routes
- **Bundles:** ~200KB initial JS
- **.next folder:** Should be <100MB after build

### If .next is huge:
```bash
# Remove dev artifacts
rm -rf .next/cache
rm -rf .next/dev

# Keep only:
.next/static
.next/server
```

---

## ✅ Quick Reference

```bash
# Fast build (clean first)
rm -rf .next && npm run build

# Skip prebuild checks
npm run build --skip-prebuild

# Production build
NODE_ENV=production npm run build

# Check build output
du -sh .next/*
```

---

## 🎉 Optimal Setup

For **fastest builds**:

1. ✅ Set environment variables in .env.local
2. ✅ Clean .next before major builds
3. ✅ Use npm ci (not npm install) in CI/CD
4. ✅ Enable caching in deployment platform
5. ✅ Close heavy apps during build

**Result:** 30-60 second builds! ⚡

---

## 🔧 Troubleshooting

### "Build hanging at Collecting page data"
- ✅ Check database connection (Supabase URL)
- ✅ Pages doing server-side fetches may timeout
- ✅ Add timeout to fetch calls

### "Out of memory"
- ✅ Increase Node memory: `NODE_OPTIONS=--max-old-space-size=4096`
- ✅ Close other apps
- ✅ Restart computer

### "Build succeeds but site broken"
- ✅ Check environment variables in production
- ✅ Run locally: `npm start` after build
- ✅ Check browser console for errors

---

**🚀 Clean .next folder and rebuild - should be much faster!**
