import { NavbarClient } from "@/components/layout/navbar-client";
import { Footer } from "@/components/layout/footer";
import Link from "next/link";
import { Shield } from "lucide-react";

export const dynamic = "force-static";

const LAST_UPDATED = "December 2024";

const sections = [
  {
    title: "1. Who We Are",
    body: [
      `MdcatStrip is a free MDCAT preparation platform operated in Pakistan, designed to help
       medical aspirants prepare for the Medical and Dental College Admission Test (MDCAT)
       conducted by the Pakistan Medical Commission (PMC).`,
      `When this policy says 'we', 'us', or 'our', it refers to MdcatStrip. When it says
       'you' or 'your', it refers to anyone who visits or creates an account on our website.`,
      `If you have any questions about this policy, contact us at mdcatstrip@gmail.com.`,
    ],
  },
  {
    title: "2. What Information We Collect",
    body: [
      `Account information: When you sign up, we collect your full name, email address,
       WhatsApp number, and your target medical university. This information is used solely
       to create and manage your account.`,
      `Quiz and practice data: We store the results of your MCQ sessions — which subjects
       you attempted, your scores, and when you practiced. This powers your personal
       analytics dashboard.`,
      `Usage data: We may collect anonymised information about how pages are accessed
       (e.g. which subject pages are most visited) to improve the platform. This data is
       never linked to individual users.`,
      `We do not collect payment card details directly. Any future payment processing will
       be handled by a third-party provider, and we will update this policy accordingly.`,
    ],
  },
  {
    title: "3. How We Use Your Information",
    body: [
      `To create and maintain your account, and authenticate you when you log in.`,
      `To show you your personal progress, scores, and analytics on your dashboard.`,
      `To send important account-related messages, such as password resets or policy
       updates. We do not send unsolicited promotional messages.`,
      `To improve MdcatStrip — for example, understanding which subjects students struggle
       with most, so we can add more questions in those areas.`,
      `We will never sell, rent, or trade your personal information to third parties for
       marketing purposes.`,
    ],
  },
  {
    title: "4. Data Storage and Security",
    body: [
      `Your data is stored on Supabase, a secure cloud database platform. All data is
       encrypted in transit using HTTPS/TLS and encrypted at rest.`,
      `Access to your account is protected by the email and password you chose at signup.
       We strongly recommend using a unique, strong password.`,
      `While we take reasonable technical measures to protect your data, no system is
       completely immune to security risks. We will notify affected users promptly in the
       unlikely event of a data breach.`,
      `Quiz session data is also stored locally in your browser's localStorage for fast
       analytics display. This data stays on your device and is not shared.`,
    ],
  },
  {
    title: "5. Cookies",
    body: [
      `We use essential session cookies to keep you logged in while you use the website.
       Without these, authentication would not function.`,
      `We do not currently use advertising cookies, tracking pixels, or third-party
       analytics cookies.`,
      `You can clear cookies at any time through your browser settings. Doing so will sign
       you out of your account.`,
    ],
  },
  {
    title: "6. Your Rights",
    body: [
      `Access: You can view the personal information we hold about you by visiting your
       dashboard.`,
      `Correction: If any of your information is incorrect — for example your name or
       university — you may contact us to have it corrected.`,
      `Deletion: You may request that we delete your account and all associated data at any
       time by emailing mdcatstrip@gmail.com. We will process deletion requests within 7 days.`,
      `Data portability: You may request a copy of your personal data in a readable format.`,
      `These rights apply under applicable Pakistani data protection principles and
       international best practices.`,
    ],
  },
  {
    title: "7. Children's Privacy",
    body: [
      `MdcatStrip is intended for students who are at least 16 years old, as MDCAT
       candidates must meet PMC age eligibility requirements.`,
      `We do not knowingly collect personal information from children under 16. If we learn
       that we have done so, we will delete that information immediately.`,
      `If you are a parent or guardian and believe your child has created an account, please
       contact us at mdcatstrip@gmail.com.`,
    ],
  },
  {
    title: "8. Third-Party Services",
    body: [
      `We use Supabase for authentication and database services. Their privacy policy
       applies to data processed through their platform.`,
      `Our website is hosted on Netlify. Netlify may collect standard server access logs as
       part of normal hosting operations.`,
      `We do not embed third-party advertising or social media tracking scripts on our
       platform.`,
    ],
  },
  {
    title: "9. Changes to This Policy",
    body: [
      `We may update this Privacy Policy from time to time as the platform grows or legal
       requirements change. We will update the 'Last updated' date at the top of this page.`,
      `For significant changes that affect your rights, we will notify you via the email
       address on your account before the changes take effect.`,
      `Continuing to use MdcatStrip after a policy update constitutes acceptance of the
       revised terms.`,
    ],
  },
  {
    title: "10. Contact Us",
    body: [
      `If you have questions, concerns, or requests relating to this Privacy Policy or how
       we handle your data, please reach out:`,
      `Email: mdcatstrip@gmail.com`,
      `We aim to respond to all privacy-related enquiries within 48 hours.`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50">

        {/* Hero */}
        <div className="border-b bg-white px-4 py-10 sm:py-14">
          <div className="mx-auto w-full max-w-3xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              We respect your privacy. This page explains what information MdcatStrip
              collects, how we use it, and the rights you have over your data.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground sm:text-sm">
              <span className="rounded-full bg-slate-100 px-3 py-1">
                Last updated: {LAST_UPDATED}
              </span>
              <Link href="/terms" className="text-primary hover:underline">
                View Terms of Use →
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
          <div className="mt-10 rounded-2xl border border-blue-100 bg-blue-50 p-6 text-center sm:p-8">
            <p className="font-semibold">Questions about your privacy?</p>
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
                href="/terms"
                className="inline-flex items-center justify-center rounded-lg border border-primary px-5 py-2 text-sm font-medium text-primary hover:bg-primary/5 transition-colors"
              >
                Read Terms of Use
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
