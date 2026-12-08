import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  CheckCircle2,
  Plus,
  Users,
} from "lucide-react";
import Link from "next/link";

export default function RecruiterPage() {
  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-lg font-black text-white">
              J
            </span>
            <span className="text-lg font-black">JobNest</span>
          </Link>
          <Link href="/" className="text-sm font-semibold text-slate-600">
            Back to candidate site
          </Link>
          <Link href="/recruiter/login" className="text-sm font-semibold text-blue-700">
            Recruiter login
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-700">
              Recruiter workspace
            </p>
            <h1 className="mt-2 text-3xl font-black text-slate-900">
              Build your next great team
            </h1>
            <p className="mt-2 text-slate-500">
              Manage roles, review applicants, and make better hires.
            </p>
          </div>
          <button style={{backgroundColor:"black",color:"white"}}>POST JOB</button>
          <Link
            href="/recruiter/register"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 font-bold text-white"
          >
            <Plus className="h-4 w-4" /> Register as recruiter
          </Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-4">
          {[
            { label: "Active jobs", value: "12", icon: BriefcaseBusiness },
            { label: "Applicants", value: "248", icon: Users },
            { label: "Shortlisted", value: "36", icon: CheckCircle2 },
            { label: "Profile views", value: "8.4K", icon: BarChart3 },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-3xl border border-slate-200 bg-white p-5"
              >
                <Icon className="h-5 w-5 text-blue-600" />
                <p className="mt-4 text-sm text-slate-500">{stat.label}</p>
                <p className="mt-1 text-3xl font-black text-slate-900">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Your job posts
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  See what is moving the needle.
                </p>
              </div>
              <button className="text-sm font-bold text-blue-700">
                Manage jobs
              </button>
            </div>
            <div className="mt-5 space-y-3">
              {[
                "Senior Frontend Engineer",
                "Product Manager",
                "Data Analyst",
              ].map((title, index) => (
                <div
                  key={title}
                  className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-bold text-slate-900">{title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Posted {index + 1} days ago ·{" "}
                      {index === 0 ? "Bengaluru" : "Hybrid"}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="font-semibold text-slate-600">
                      {[84, 62, 41][index]} applicants
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      Active
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <aside className="rounded-3xl bg-gradient-to-br from-violet-600 to-blue-700 p-6 text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-100">
              Hiring score
            </p>
            <p className="mt-3 text-5xl font-black">86%</p>
            <p className="mt-3 text-sm leading-6 text-violet-50">
              Your listings are outperforming similar roles in candidate
              engagement.
            </p>
            <button className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-violet-700">
              View insights <ArrowRight className="h-4 w-4" />
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
