import { NavbarClient } from "@/components/layout/navbar-client";
import { Footer } from "@/components/layout/footer";
import Link from "next/link";
import { FileText } from "lucide-react";

export const dynamic = "force-static";

const LAST_UPDATED = "December 2024";

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: [
      `By accessing or using MdcatStrip — whether by browsing the website, creating an
       account, or using any of our practice tools — you agree to be bound by these Terms
       of Use.`,
      `If you do not agree with any part of these terms, please do not use the platform.`,
      `These terms apply to all visitors, registered students, and any other users of the
       website.`,
    ],
  },
  {
    title: "2. Description of Service",
    body: [
      `MdcatStrip is an online MDCAT preparation platform. We provide subject-wise MCQ
       practice, past papers, personal analytics, and study resources for students
       preparing for the Pakistan Medical Commission (PMC) MDCAT examination.`,
      `The platform is available in a free tier and a paid Pro tier. The features available
       under each tier are described on our Pricing page.`,
      `We reserve the right to modify, suspend, or discontinue any part of the service at
       any time, with or without notice. We will make reasonable efforts to inform users of
       significant changes.`,
    ],
  },
  {
    title: "3. User Accounts",
    body: [
      `To access practice MCQs and track your progress, you must create an account using a
       valid email address. You are responsible for providing accurate information during
       signup.`,
      `You are responsible for maintaining the confidentiality of your password. Do not
       share your login credentials with anyone else.`,
      `You must notify us immediately at mdcatstrip@gmail.com if you believe your account
       has been accessed without your authorisation.`,
      `Each person may hold only one account. Creating multiple accounts to circumvent
       free-tier limits is prohibited and may result in all accounts being suspended.`,
    ],
  },
  {
    title: "4. Acceptable Use",
    body: [
      `MdcatStrip is provided for personal, non-commercial educational use only. You may
       not use the platform for any commercial purpose without our written consent.`,
      `You agree not to copy, reproduce, redistribute, or republish any MCQs, past paper
       questions, or other content from MdcatStrip without prior written permission.`,
      `You must not attempt to access, probe, or test the security of our systems, or
       interfere with the platform in any way that could harm other users or our
       infrastructure.`,
      `You must not use automated tools, bots, or scrapers to extract content from the
       platform.`,
      `Any conduct that is abusive, deceptive, or harmful to other students or to the
       integrity of MDCAT preparation is strictly prohibited.`,
    ],
  },
  {
    title: "5. Intellectual Property",
    body: [
      `All content on MdcatStrip — including MCQ questions, explanations, past paper
       materials, the website design, logo, and code — is the intellectual property of
       MdcatStrip unless otherwise stated.`,
      `You may use our content for your personal study only. You may not publish, sell,
       license, or distribute our content in any form without written permission.`,
      `Past paper questions sourced from PMC remain the intellectual property of PMC. We
       present them under fair use for educational purposes.`,
      `If you believe any content on MdcatStrip infringes your copyright, please contact
       us at mdcatstrip@gmail.com with details.`,
    ],
  },
  {
    title: "6. Pro Subscription and Payments",
    body: [
      `The Pro plan provides access to additional MCQs, all past papers, and advanced
       analytics features. Pricing is listed on our Pricing page in Pakistani Rupees.`,
      `Payment is currently processed manually via JazzCash or EasyPaisa. By upgrading,
       you authorise the agreed payment for the selected period.`,
      `Pro access is activated after payment is confirmed. If there is a delay, contact us
       at mdcatstrip@gmail.com.`,
      `Refunds are considered on a case-by-case basis. If you experience a technical issue
       preventing you from accessing Pro content, contact us within 7 days of your payment
       and we will resolve it or issue a refund.`,
      `We reserve the right to change pricing with 14 days' notice to existing
       subscribers.`,
    ],
  },
  {
    title: "7. Educational Disclaimer",
    body: [
      `MdcatStrip is a supplementary study tool. It is not affiliated with, endorsed by,
       or officially connected to the Pakistan Medical Commission (PMC) or any medical
       university.`,
      `While we strive to keep all MCQs and content accurate and aligned with the PMC
       syllabus, we cannot guarantee that every question reflects the exact format or
       content of the official MDCAT examination.`,
      `Your performance on MdcatStrip is not a guarantee of your performance in the actual
       MDCAT. Use this platform as one part of a broader preparation strategy.`,
      `We strongly recommend cross-referencing our content with official PMC study guides
       and other credible sources.`,
    ],
  },
  {
    title: "8. Limitation of Liability",
    body: [
      `MdcatStrip is provided on an 'as is' and 'as available' basis. We make no
       warranties, expressed or implied, about the accuracy, reliability, or suitability
       of the platform for any particular purpose.`,
      `To the fullest extent permitted by law, MdcatStrip shall not be liable for any
       indirect, incidental, or consequential damages arising from your use of — or
       inability to use — the platform, including but not limited to loss of data or
       disappointing exam results.`,
      `Our total liability to you in connection with the service shall not exceed the
       amount you paid us in the 30 days prior to the claim.`,
    ],
  },
  {
    title: "9. Privacy",
    body: [
      `Your use of MdcatStrip is also governed by our Privacy Policy, which is
       incorporated into these Terms of Use by reference.`,
      `By using the platform, you consent to the collection and use of your information as
       described in the Privacy Policy.`,
    ],
  },
  {
    title: "10. Account Termination",
    body: [
      `You may delete your account at any time by contacting us at mdcatstrip@gmail.com.
       Upon deletion, your personal data will be removed within 7 days.`,
      `We reserve the right to suspend or terminate your account without notice if you
       violate these Terms of Use, engage in fraudulent activity, or use the platform in a
       way that harms other users.`,
      `Upon termination, your right to use the service ceases immediately. Any unused Pro
       subscription time will be refunded on a pro-rata basis.`,
    ],
  },
  {
    title: "11. Changes to These Terms",
    body: [
      `We may update these Terms of Use from time to time. The updated version will be
       posted on this page with a revised date.`,
      `For material changes, we will notify registered users via email at least 7 days
       before the new terms take effect.`,
      `Your continued use of MdcatStrip after the effective date of any change constitutes
       your acceptance of the updated Terms.`,
    ],
  },
  {
    title: "12. Governing Law",
    body: [
      `These Terms of Use are governed by the laws of Pakistan. Any disputes arising from
       your use of MdcatStrip shall be subject to the exclusive jurisdiction of the courts
       of Pakistan.`,
      `If any provision of these terms is found to be unenforceable, the remaining
       provisions will continue in full effect.`,
    ],
  },
  {
    title: "13. Contact",
    body: [
      `For any questions, concerns, or requests regarding these Terms of Use, please
       contact us:`,
      `Email: mdcatstrip@gmail.com`,
      `We will respond to all enquiries within 48 hours.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50">

        {/* Hero */}
        <div className="border-b bg-white px-4 py-10 sm:py-14">
          <div className="mx-auto w-full max-w-3xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Terms of Use
            </h1>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              These terms govern your use of MdcatStrip. Please read them carefully
              before creating an account or using our practice tools.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground sm:text-sm">
              <span className="rounded-full bg-slate-100 px-3 py-1">
                Last updated: {LAST_UPDATED}
              </span>
              <Link href="/privacy" className="text-primary hover:underline">
                View Privacy Policy →
              </Link>
            </div>
          </div>
        </div>

        {/* Table of contents */}
        <div className="border-b bg-white px-4 py-6">
          <div className="mx-auto w-full max-w-3xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Contents
            </p>
            <ol className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {sections.map((s) => (
                <li key={s.title}>
                  <a
                    href={`#${s.title.replace(/\s+/g, "-").toLowerCase()}`}
                    className="text-sm text-primary hover:underline"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Body */}
        <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14">
          <div className="space-y-6">
            {sections.map((section) => (
              <div
                key={section.title}
                id={section.title.replace(/\s+/g, "-").toLowerCase()}
                className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8"
              >
                <h2 className="mb-4 text-lg font-bold sm:text-xl">
                  {section.title}
                </h2>
                <div className="space-y-3">
                  {section.body.map((para, i) => (
                    <p
                      key={i}
                      className="text-sm leading-relaxed text-muted-foreground sm:text-base"
                    >
                      {para.replace(/\s+/g, " ").trim()}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="mt-10 rounded-2xl border border-indigo-100 bg-indigo-50 p-6 text-center sm:p-8">
            <p className="font-semibold">Questions about these terms?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Reach us at{" "}
              <a
                href="mailto:mdcatstrip@gmail.com"
                className="text-primary hover:underline"
              >
                mdcatstrip@gmail.com
              </a>{" "}
              and we will respond within 48 hours.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Link
                href="/privacy"
                className="inline-flex items-center justify-center rounded-lg border border-primary px-5 py-2 text-sm font-medium text-primary hover:bg-primary/5 transition-colors"
              >
                Read Privacy Policy
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
