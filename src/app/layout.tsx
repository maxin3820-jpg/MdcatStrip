import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// display:swap prevents invisible text during font load
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  preload: true,
  variable: "--font-inter",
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
      <body className={`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}
