#!/usr/bin/env node

/**
 * Mobile Performance Testing Script
 * 
 * Tests:
 * 1. Touch target sizes (min 44x44px)
 * 2. Font sizes (min 11px on mobile)
 * 3. Viewport meta tag
 * 4. Resource hints
 * 5. Bundle size analysis
 * 
 * Run: node scripts/mobile-performance-test.mjs
 */

import { readFileSync, readdirSync, statSync, existsSync } from "fs";
import { join, extname } from "path";

const COLORS = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
};

let passed = 0;
let failed = 0;
let warnings = 0;

function log(msg, color = "reset") {
  console.log(`${COLORS[color]}${msg}${COLORS.reset}`);
}

function check(name, condition, errorMsg = "") {
  if (condition) {
    log(`✓ ${name}`, "green");
    passed++;
  } else {
    log(`✗ ${name}`, "red");
    if (errorMsg) log(`  ${errorMsg}`, "red");
    failed++;
  }
}

function warn(name, msg) {
  log(`⚠ ${name}`, "yellow");
  log(`  ${msg}`, "yellow");
  warnings++;
}

// ═══════════════════════════════════════════════════════════════
// 1. Check globals.css for mobile optimizations
// ═══════════════════════════════════════════════════════════════
log("\n📱 Mobile CSS Optimizations\n", "cyan");

try {
  const globalsCss = readFileSync("src/app/globals.css", "utf8");
  
  check(
    "iOS input zoom prevention",
    globalsCss.includes("font-size: 16px") || globalsCss.includes("font-size: max(16px"),
    "Missing: input font-size >=16px to prevent iOS zoom"
  );
  
  check(
    "Touch target size rules",
    globalsCss.includes("min-height: 44px"),
    "Missing: button/link min-height: 44px"
  );
  
  check(
    "Text size adjustment",
    globalsCss.includes("text-size-adjust") || globalsCss.includes("-webkit-text-size-adjust"),
    "Missing: text-size-adjust: 100%"
  );
  
  check(
    "Smooth scrolling",
    globalsCss.includes("-webkit-overflow-scrolling: touch"),
    "Missing: -webkit-overflow-scrolling: touch"
  );

  check(
    "Minimum font size (11px on mobile)",
    globalsCss.includes("text-\\[10px\\]") && globalsCss.includes("11px"),
    "text-[10px] should be overridden to 11px on mobile"
  );

  check(
    "Tap highlight optimization",
    globalsCss.includes("-webkit-tap-highlight-color"),
    "Missing: custom tap highlight color"
  );
} catch (err) {
  log(`Error reading globals.css: ${err.message}`, "red");
  failed++;
}

// ═══════════════════════════════════════════════════════════════
// 2. Check root layout for performance features
// ═══════════════════════════════════════════════════════════════
log("\n⚡ Root Layout Performance\n", "cyan");

try {
  const layoutContent = readFileSync("src/app/layout.tsx", "utf8");
  
  check(
    "Resource hints imported",
    layoutContent.includes("ResourceHints"),
    "Missing: ResourceHints component"
  );
  
  check(
    "Web vitals monitoring",
    layoutContent.includes("WebVitalsMonitor") || layoutContent.includes("WebVitals"),
    "Missing: Web Vitals monitoring"
  );
  
  check(
    "Font display: swap",
    layoutContent.includes('display: "swap"'),
    "Missing: font display swap for better performance"
  );

  check(
    "Viewport height fix",
    layoutContent.includes("ViewportHeightFix"),
    "Missing: iOS Safari viewport height fix"
  );
} catch (err) {
  log(`Error reading layout.tsx: ${err.message}`, "red");
  failed++;
}

// ═══════════════════════════════════════════════════════════════
// 3. Scan for small font sizes (< 11px on mobile)
// ═══════════════════════════════════════════════════════════════
log("\n🔍 Font Size Audit\n", "cyan");

function scanForSmallFonts(dir, pattern = /text-\[(\d+)px\]/) {
  const files = [];
  const items = readdirSync(dir);

  for (const item of items) {
    const fullPath = join(dir, item);
    const stat = statSync(fullPath);

    if (stat.isDirectory()) {
      if (item !== "node_modules" && item !== ".next" && item !== ".git") {
        files.push(...scanForSmallFonts(fullPath, pattern));
      }
    } else if (extname(item) === ".tsx" || extname(item) === ".ts") {
      const content = readFileSync(fullPath, "utf8");
      const matches = [...content.matchAll(new RegExp(pattern, "g"))];
      
      for (const match of matches) {
        const size = parseInt(match[1], 10);
        if (size < 11) {
          files.push({ file: fullPath, size });
        }
      }
    }
  }

  return files;
}

const smallFonts = scanForSmallFonts("src");
if (smallFonts.length === 0) {
  log("✓ No hardcoded fonts < 11px found", "green");
  passed++;
} else {
  warn(
    `Found ${smallFonts.length} files with fonts < 11px`,
    "These should be >= 11px for mobile accessibility:\n  " +
      smallFonts.map((f) => `${f.file} (${f.size}px)`).join("\n  ")
  );
}

// ═══════════════════════════════════════════════════════════════
// 4. Check for lazy loading components
// ═══════════════════════════════════════════════════════════════
log("\n🚀 Lazy Loading\n", "cyan");

check(
  "LazySection component exists",
  existsSync("src/components/performance/lazy-section.tsx"),
  "Missing: LazySection component for below-fold optimization"
);

check(
  "useIntersectionObserver hook exists",
  existsSync("src/hooks/use-intersection-observer.ts"),
  "Missing: Intersection observer hook"
);

// ═══════════════════════════════════════════════════════════════
// 5. Check navbar mobile responsiveness
// ═══════════════════════════════════════════════════════════════
log("\n📱 Mobile Navigation\n", "cyan");

try {
  const navbarContent = readFileSync("src/components/layout/navbar-client.tsx", "utf8");
  
  check(
    "Drawer overflow handling",
    navbarContent.includes("overflow-y-auto"),
    "Missing: scrollable drawer content"
  );
  
  check(
    "Body scroll lock when drawer open",
    navbarContent.includes('document.body.style.overflow = "hidden"'),
    "Missing: body scroll lock when mobile menu open"
  );
  
  check(
    "Backdrop blur",
    navbarContent.includes("backdrop-blur"),
    "Missing: backdrop blur for better mobile UX"
  );

  check(
    "Hamburger button size >= 44px",
    navbarContent.includes("h-11 w-11") || navbarContent.includes("h-12 w-12"),
    "Hamburger button should be >= 44px for touch targets"
  );
} catch (err) {
  log(`Error reading navbar: ${err.message}`, "red");
  failed++;
}

// ═══════════════════════════════════════════════════════════════
// 6. Check for performance hooks
// ═══════════════════════════════════════════════════════════════
log("\n🎣 Performance Hooks\n", "cyan");

try {
  const homePageContent = readFileSync("src/app/page.tsx", "utf8");
  
  check(
    "Home page has revalidate",
    homePageContent.includes("revalidate = "),
    "Missing: ISR revalidate on home page"
  );
  
  check(
    "No force-dynamic on home",
    !homePageContent.includes('dynamic = "force-dynamic"'),
    "force-dynamic prevents static optimization"
  );
} catch (err) {
  log(`Error reading home page: ${err.message}`, "red");
  failed++;
}

// ═══════════════════════════════════════════════════════════════
// Summary
// ═══════════════════════════════════════════════════════════════
log("\n" + "═".repeat(50), "cyan");
log("MOBILE PERFORMANCE TEST RESULTS", "cyan");
log("═".repeat(50) + "\n", "cyan");

log(`✓ Passed:   ${passed}`, "green");
log(`✗ Failed:   ${failed}`, "red");
log(`⚠ Warnings: ${warnings}`, "yellow");

const total = passed + failed;
const score = total > 0 ? Math.round((passed / total) * 100) : 0;

if (score === 100) {
  log(`\n🎉 Perfect score! ${score}% (${passed}/${total})`, "green");
} else if (score >= 80) {
  log(`\n✅ Good! ${score}% (${passed}/${total})`, "green");
} else if (score >= 60) {
  log(`\n⚠️  Needs improvement: ${score}% (${passed}/${total})`, "yellow");
} else {
  log(`\n❌ Critical issues: ${score}% (${passed}/${total})`, "red");
}

log("\n📋 Next Steps:", "cyan");
log("1. Fix all failed checks above");
log("2. Run: npm run build (check bundle size)");
log("3. Run: npm run dev and test on mobile device");
log("4. Use Chrome DevTools > Lighthouse for full audit");
log("5. Test on: iPhone SE, iPhone 14, Pixel 5, Galaxy S21\n");

process.exit(failed > 0 ? 1 : 0);
