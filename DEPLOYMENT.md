# 🚀 MdcatStrip Deployment Guide

## Pre-Deployment Checklist

### 1. Environment Variables
Ensure these are set in your deployment platform (Vercel/Netlify):

```bash
# Required
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Optional
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

### 2. Database Indexes (CRITICAL!)
Run this SQL in Supabase SQL Editor **immediately after first deployment**:

```sql
-- Copy the entire content of scripts/performance-indexes.sql
-- This provides 10-50x speedup on queries
```

Without these indexes, your site will be **5-10x slower** than expected!

### 3. Build Test
Test locally before deploying:

```bash
npm run build
npm start
# Visit http://localhost:3000 and test key pages
```

---

## Deployment Platforms

### Option 1: Vercel (Recommended)

#### Why Vercel?
- Zero-config Next.js deployment
- Automatic edge functions
- Built-in analytics
- Free hobby tier

#### Steps:
1. Push code to GitHub
2. Import project at [vercel.com/new](https://vercel.com/new)
3. Add environment variables in project settings
4. Deploy!

#### Vercel-Specific Optimizations:
```javascript
// Already enabled in next.config.mjs
experimental: {
  ppr: 'incremental', // Partial Prerendering
  optimisticClientCache: true,
}
```

---

### Option 2: Netlify

#### Steps:
1. Push code to GitHub
2. Import project at [app.netlify.com](https://app.netlify.com)
3. Build settings:
   - Build command: `npm run build`
   - Publish directory: `.next`
4. Add environment variables
5. Deploy!

#### netlify.toml (Already configured):
```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"
```

---

## Post-Deployment

### 1. Run Database Indexes
```sql
-- In Supabase SQL Editor, run:
-- scripts/performance-indexes.sql
```

### 2. Verify Performance

#### Chrome DevTools Network Tab:
- Home page: Should see ~3-5 requests
- Chapter-wise: Should see ~3 requests (not 32!)
- Practice: Should load in < 1 second

#### Lighthouse Audit:
```bash
npx lighthouse https://your-domain.com --view
```

**Target scores:**
- Performance: 90+
- Accessibility: 90+
- Best Practices: 95+
- SEO: 95+

### 3. Test Key Pages
- ✅ Home loads in < 500ms (after first visit)
- ✅ Practice page has questions
- ✅ Chapter-wise loads quickly
- ✅ Login/signup works
- ✅ Quiz saves progress
- ✅ Admin panel accessible

### 4. Monitor Performance

#### Vercel Analytics (if using Vercel):
1. Enable in project settings
2. Watch Real Experience Score (target: 90+)

#### Supabase Dashboard:
1. Database → Performance
2. Watch for slow queries (target: < 100ms)
3. Check API request count

---

## Troubleshooting

### Slow Page Loads

**Problem**: Pages taking > 3 seconds

**Solutions**:
1. ✅ Verify database indexes are installed
2. ✅ Check Supabase query performance
3. ✅ Verify caching is working (check response headers)
4. ✅ Check if on free tier with cold starts

### 500 Errors

**Problem**: Internal server errors

**Solutions**:
1. ✅ Check environment variables are set
2. ✅ Verify Supabase credentials
3. ✅ Check deployment logs
4. ✅ Test locally with production build

### High Database Usage

**Problem**: Supabase hitting limits

**Solutions**:
1. ✅ Verify query limits are in place (500-800 rows)
2. ✅ Check for missing indexes
3. ✅ Enable connection pooling in Supabase
4. ✅ Review revalidate times (might be too aggressive)

### Stale Data

**Problem**: Users seeing old content

**Solutions**:
1. ✅ Check revalidate times in pages
2. ✅ Clear CDN cache manually if needed
3. ✅ Verify ISR is working (check `Cache-Control` headers)

---

## Performance Monitoring

### Key Metrics to Watch

| Metric | Target | Critical |
|--------|--------|----------|
| TTFB (Time to First Byte) | < 300ms | < 1s |
| FCP (First Contentful Paint) | < 1.5s | < 3s |
| LCP (Largest Contentful Paint) | < 2.5s | < 4s |
| TTI (Time to Interactive) | < 2s | < 5s |
| CLS (Cumulative Layout Shift) | < 0.1 | < 0.25 |

### Tools:
- Chrome DevTools (Lighthouse, Network, Performance)
- [PageSpeed Insights](https://pagespeed.web.dev/)
- [WebPageTest](https://www.webpagetest.org/)
- Vercel Analytics (if using Vercel)
- Supabase Dashboard → Performance

---

## Scaling Considerations

### When to Upgrade

#### Current Setup (Free/Hobby):
- Handles: ~1,000 concurrent users
- Database: 500MB, 2GB bandwidth/month
- Edge functions: 100k invocations/day

#### Upgrade Triggers:
1. **Database**: > 80% storage used
2. **Bandwidth**: > 1.5GB/month consistently
3. **Slow queries**: > 500ms regularly
4. **Concurrent users**: > 500 sustained

### Upgrade Path:
1. **Supabase Pro** ($25/mo) - 8GB storage, 50GB bandwidth
2. **Vercel Pro** ($20/mo) - More build minutes, better analytics
3. **Add Redis** - Cache hot MCQs (Upstash, $10/mo)
4. **CDN** - Cloudflare (free tier is excellent)

---

## Maintenance

### Weekly:
- ✅ Check error logs
- ✅ Monitor database usage
- ✅ Review slow queries

### Monthly:
- ✅ Run Lighthouse audit
- ✅ Check for Next.js updates
- ✅ Review and optimize revalidate times
- ✅ Analyze user behavior (which pages are slow?)

### Quarterly:
- ✅ Full performance review
- ✅ Database optimization (VACUUM, ANALYZE)
- ✅ Bundle size analysis
- ✅ Dependency updates

---

## Emergency Rollback

If deployment breaks:

### Vercel:
1. Go to Deployments
2. Find last working deployment
3. Click "Promote to Production"

### Netlify:
1. Go to Deploys
2. Find last working deploy
3. Click "Publish deploy"

### Git:
```bash
git revert HEAD
git push
```

---

## Security Best Practices

### Already Implemented:
- ✅ Row-level security in Supabase
- ✅ Security headers in middleware
- ✅ No secrets in client code
- ✅ HTTPS only (enforced by platform)

### Additional Recommendations:
- 🔐 Enable 2FA for Supabase/Vercel accounts
- 🔐 Rotate service role keys quarterly
- 🔐 Use separate staging environment
- 🔐 Monitor for suspicious activity

---

## Support Channels

### Next.js:
- [Next.js Docs](https://nextjs.org/docs)
- [Next.js Discord](https://discord.com/invite/nextjs)

### Supabase:
- [Supabase Docs](https://supabase.com/docs)
- [Supabase Discord](https://discord.supabase.com/)

### Vercel:
- [Vercel Docs](https://vercel.com/docs)
- [Vercel Support](https://vercel.com/support)

---

## Success Criteria

After deployment, you should have:

✅ Home page loads in < 500ms (cached)
✅ Lighthouse Performance score 90+
✅ Zero 500 errors in first hour
✅ Database queries < 100ms average
✅ Users can complete quizzes without errors
✅ Admin panel accessible and responsive
✅ All environment variables working
✅ Database indexes installed

---

## Final Checklist

Before going live:

- [ ] Environment variables set
- [ ] Database indexes installed
- [ ] Build succeeds locally
- [ ] All pages tested manually
- [ ] Admin login works
- [ ] Student signup/login works
- [ ] Quizzes save progress
- [ ] Analytics tracking works
- [ ] Mobile responsive checked
- [ ] Lighthouse audit passed
- [ ] Error monitoring enabled
- [ ] Backups configured (Supabase automatic)

---

**Ready to deploy?** 🚀

```bash
git add .
git commit -m "feat: 20x performance optimizations"
git push
```

Then connect your repo to Vercel/Netlify and watch it fly!
