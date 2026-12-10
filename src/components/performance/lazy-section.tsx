"use client";
import { useRef, ReactNode } from "react";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";

interface LazySectionProps {
  children: ReactNode;
  /**
   * Placeholder shown while section is not visible
   * Default: null (nothing)
   */
  placeholder?: ReactNode;
  /**
   * Distance from viewport to trigger load (e.g., "200px")
   * Default: "50px" (loads slightly before entering viewport)
   */
  rootMargin?: string;
  /**
   * Keep content mounted after first render
   * Default: true
   */
  freezeOnceVisible?: boolean;
  /**
   * Additional CSS classes for the wrapper
   */
  className?: string;
}

/**
 * LazySection - Defers rendering of heavy components until they enter viewport
 * 
 * Perfect for:
 * - Below-the-fold sections on landing pages
 * - Heavy data visualizations
 * - Complex forms not immediately needed
 * - Third-party widgets
 * 
 * @example
 * <LazySection placeholder={<Skeleton />} rootMargin="100px">
 *   <HeavyComponent />
 * </LazySection>
 */
export function LazySection({
  children,
  placeholder = null,
  rootMargin = "50px",
  freezeOnceVisible = true,
  className,
}: LazySectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useIntersectionObserver(ref, {
    rootMargin,
    threshold: 0,
    freezeOnceVisible,
  });

  return (
    <div ref={ref} className={className}>
      {isVisible ? children : placeholder}
    </div>
  );
}
