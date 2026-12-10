'use client';

import { useEffect } from 'react';

/**
 * Mobile-specific performance optimizations
 * Reduces main-thread blocking and improves LCP
 */
export function MobileOptimizer() {
  useEffect(() => {
    // Defer non-critical rendering for mobile
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      // Reduce animation complexity on mobile
      document.documentElement.style.setProperty('--animation-duration', '0.2s');
      
      // Hint to browser about scroll performance
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
    }
  }, []);

  return null;
}
