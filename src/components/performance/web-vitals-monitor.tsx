"use client";
import { useEffect } from "react";
import { useReportWebVitals } from "next/web-vitals";

/**
 * Web Vitals Monitor
 * Tracks Core Web Vitals and logs them in development
 * In production, you can send these to analytics
 * 
 * Core Web Vitals:
 * - FCP: First Contentful Paint (<1.8s good)
 * - LCP: Largest Contentful Paint (<2.5s good)
 * - FID: First Input Delay (<100ms good)
 * - CLS: Cumulative Layout Shift (<0.1 good)
 * - TTFB: Time to First Byte (<800ms good)
 * - INP: Interaction to Next Paint (<200ms good)
 */
export function WebVitalsMonitor() {
  useReportWebVitals((metric) => {
    const { name, value, rating, id } = metric;

    // Log in development
    if (process.env.NODE_ENV === "development") {
      const color = rating === "good" ? "🟢" : rating === "needs-improvement" ? "🟡" : "🔴";
      console.log(`${color} ${name}: ${Math.round(value)}ms (${rating})`);
    }

    // Send to analytics in production
    if (process.env.NODE_ENV === "production" && typeof window !== "undefined") {
      // Example: Google Analytics
      if (window.gtag) {
        window.gtag("event", name, {
          event_category: "Web Vitals",
          value: Math.round(name === "CLS" ? value * 1000 : value),
          event_label: id,
          non_interaction: true,
        });
      }

      // Example: Custom analytics endpoint
      // fetch("/api/analytics/vitals", {
      //   method: "POST",
      //   body: JSON.stringify({ name, value, rating, id }),
      //   headers: { "Content-Type": "application/json" },
      // });
    }
  });

  return null; // This component doesn't render anything
}

// Type augmentation for gtag
declare global {
  interface Window {
    gtag?: (
      command: string,
      eventName: string,
      params?: Record<string, any>
    ) => void;
  }
}
