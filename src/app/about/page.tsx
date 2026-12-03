import { NavbarClient } from "@/components/layout/navbar-client";
import { BookMarked, Users, Target, Star, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-static";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 px-4 py-12 sm:py-16 text-center">
          <span className="mb-3 inline-block rounded-full bg-green-100 px-4 py-1 text-xs font-semibold text-green-700 sm:text-sm">
            About Us
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Built by students,{" "}
            <span className="text-primary">for students</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
            MdcatStrip is a free MDCAT preparation platform for Pakistani medical aspirants.
          </p>
        </div>

        <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:py-14 space-y-10">

          <div className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold sm:text-2xl">Our Mission</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              MdcatStrip was created to give every Pakistani medical aspirant access to
              high-quality MDCAT preparation — without expensive coaching centres or cluttered apps.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Our MCQs are carefully mapped to the PMC MDCAT syllabus, with clear explanations
              so you understand the concept, not just memorise the answer.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { value: "5,000+",  label: "MCQs Available"    },
              { value: "50,000+", label: "Students Enrolled" },
              { value: "10+",     label: "Past Papers"        },
              { value: "5",       label: "Subjects Covered"   },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border bg-white p-4 text-center shadow-sm sm:p-5">
                <p className="text-2xl font-extrabold text-primary sm:text-3xl">{s.value}</p>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { icon: <BookMarked className="h-5 w-5 text-primary" />, title: "PMC Syllabus Aligned",  desc: "Every question is mapped to the official PMC MDCAT syllabus."                            },
              { icon: <Users      className="h-5 w-5 text-primary" />, title: "50,000+ Students",       desc: "Join a growing community of Pakistani medical aspirants."                              },
              { icon: <Target     className="h-5 w-5 text-primary" />, title: "Instant Feedback",       desc: "Know immediately if you're right or wrong, with a clear explanation."                 },
              { icon: <Star       className="h-5 w-5 text-primary" />, title: "Expert-reviewed MCQs",   desc: "Questions reviewed by experienced medical educators and MDCAT toppers."                },
            ].map((f) => (
              <div key={f.title} className="flex gap-4 rounded-xl border bg-white p-5 shadow-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">{f.icon}</div>
                <div>
                  <h3 className="font-semibold text-sm sm:text-base">{f.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold sm:text-2xl mb-5">Subjects Covered</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                { icon: "🧬", subject: "Biology",           stat: "1,800+ MCQs", color: "bg-green-50  border-green-200"  },
                { icon: "⚗️", subject: "Chemistry",         stat: "1,200+ MCQs", color: "bg-blue-50   border-blue-200"   },
                { icon: "⚛️", subject: "Physics",           stat: "800+ MCQs",   color: "bg-purple-50 border-purple-200" },
                { icon: "📖", subject: "English",           stat: "600+ MCQs",   color: "bg-yellow-50 border-yellow-200" },
                { icon: "🧩", subject: "Logical Reasoning", stat: "500+ MCQs",   color: "bg-red-50    border-red-200"    },
              ].map((s) => (
                <div key={s.subject} className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center ${s.color}`}>
                  <span className="text-2xl sm:text-3xl">{s.icon}</span>
                  <p className="text-xs font-semibold sm:text-sm">{s.subject}</p>
                  <p className="text-xs text-muted-foreground">{s.stat}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border bg-gradient-to-r from-blue-50 to-indigo-50 p-6 text-center sm:p-8">
            <h3 className="text-lg font-bold sm:text-xl">Ready to start your MDCAT prep?</h3>
            <p className="mt-2 text-sm text-muted-foreground">Join 50,000+ students. Free to start.</p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Link href="/signup">
                <Button className="w-full gap-2 sm:w-auto">Start for free <ArrowRight className="h-4 w-4" /></Button>
              </Link>
              <Link href="/pricing">
                <Button variant="outline" className="w-full sm:w-auto">View pricing</Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t bg-slate-50 px-4 py-6 text-center text-xs text-muted-foreground sm:text-sm">
        © {new Date().getFullYear()} MdcatStrip
      </footer>
    </div>
  );
}
