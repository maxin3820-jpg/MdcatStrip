import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { WebVitals } from "@/components/web-vitals";
import { ResourceHints } from "@/components/performance/resource-hints";
import { PriorityHints } from "@/components/performance/priority-hints";
import { WebVitalsMonitor } from "@/components/performance/web-vitals-monitor";
import { ViewportHeightFix } from "@/components/performance/viewport-height-fix";
import { MobileOptimizer } from "@/components/performance/mobile-optimizer";

// CRITICAL: Aggressive font optimization for mobile LCP
// display:swap + font-display:optional reduces font blocking
const inter = Inter({
  subsets: ["latin"],
  display: "optional", // Changed from swap - allows system font if network is slow
  preload: true,
  variable: "--font-inter",
  weight: ["400", "600", "700"], // Reduced to 3 weights (removed 500 and 800)
  fallback: ['system-ui', '-apple-system', 'arial'], // Fast system fonts
  adjustFontFallback: true, // Reduce CLS
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mdcatstrip.netlify.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "MdcatStrip — MDCAT Preparation for Pakistani Students",
  description:
    "Practice Biology, Chemistry, Physics, English, and Logical Reasoning MCQs for MDCAT.",
  icons: {
    icon: "/favicon.png",
    apple: "/icon-192.png",
  },
  openGraph: {
    title: "MdcatStrip — MDCAT Preparation",
    description: "Free MCQ practice for Pakistani medical students.",
    url: siteUrl,
    siteName: "MdcatStrip",
    images: [{ url: "/og-logo.png", width: 1200, height: 400 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MdcatStrip — MDCAT Preparation",
    description: "Free MCQ practice for Pakistani medical students.",
    images: ["/og-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <ResourceHints />
        <PriorityHints />
      </head>
      <body className={`${inter.className} antialiased`}>
        <WebVitals />
        <WebVitalsMonitor />
        <ViewportHeightFix />
        <MobileOptimizer />
        {children}
      </body>
    </html>
  );
}
