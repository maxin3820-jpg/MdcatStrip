import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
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
    images: [{ url: "/og-logo.png", width: 1200, height: 400 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
