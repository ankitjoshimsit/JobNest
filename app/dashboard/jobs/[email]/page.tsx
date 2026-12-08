"use client"
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {useSelector} from "react-redux"
import {RootState} from "@/redux/store"
import { setBellPressedSnapshot } from "@/redux/slices/currentJobsSlice"; 
// import { setAutoRefreshSnapshot } from "@/redux/slices/currentJobsSlice";
import { logout } from "@/redux/slices/authSlice";
import {
  ArrowRight,
  BellDot,
  Building2,
  CheckCircle2,
  CircleDollarSign,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import {
  JobSearchBar,
  JobSearchProvider,
  JobSearchResults,
} from "@/components/job-search";
import {
  type ReactNode,
} from "react";

type RecruiterJob = {
  _id: string;
  title: string;
  company: { name: string } | null;
  location: string;
  type: string;
  salary: string;
  experience: string;
  description: string;
  skills: string[];
  status: "active" | "paused" | "closed";
  expiresAt?: string | Date | null;
  display: boolean;
};

const stats = [
  { label: "Jobs Posted", value: "12.5K+" },
  { label: "Companies", value: "3.4K+" },
  { label: "Career Boost", value: "92%" },
];

const companyCards = [
  { name: "Microsoft", label: "Software", jobs: "318 Jobs" },
  { name: "Google", label: "Product", jobs: "212 Jobs" },
  { name: "Amazon", label: "Operations", jobs: "456 Jobs" },
  { name: "Infosys", label: "IT Services", jobs: "890 Jobs" },
];

const roleHighlights = [
  { title: "Top Hiring Roles", subtitle: "Product, Data, Cloud" },
  { title: "High Salary Bands", subtitle: "₹18L - ₹45L" },
  { title: "Emerging Skills", subtitle: "AI, UX, Security" },
];

const steps = [
  {
    title: "Create your profile",
    description: "Add your resume, skills, and career preference in minutes.",
    icon: Users,
  },
  {
    title: "Get matched",
    description: "Receive relevant openings and recruiter outreach instantly.",
    icon: Sparkles,
  },
  {
    title: "Apply with confidence",
    description: "Track applications and move faster with jobs that fit your goals.",
    icon: CheckCircle2,
  },
];
import { useParams } from "next/navigation";

export default function Home() {

    const a = useSelector(
      (state: RootState) => state.currentJobs.jobsCountAtAutoRefresh,
    );
    const b= useSelector(
      (state:RootState)=>state.currentJobs.jobsCountAtBellPressed
    )
    
    // console.log(a,b)
  const params = useParams();

  const email = decodeURIComponent(params.email as string);

  const dispatch=useDispatch()
  const router=useRouter()
  const [diff,setDiff]=useState(0)
const handleBellPressed = async () => {
  try {
   const response = await fetch(
      email ? `/api/jobs?email=${encodeURIComponent(email)}` : "/api/jobs"
    );

    const data: {
      jobs?: RecruiterJob[];
      message?: string;
    } = await response.json();

    if (!response.ok) {
      
      throw new Error(
        data.message || "Unable to load jobs."
      );
    }

    const jobList = Array.isArray(data)
      ? data
      : data?.jobs;
    
    if (!Array.isArray(jobList)) {
      throw new Error(
        "The jobs response was not in the expected format."
      );
    }

    console.log(jobList.length)

    dispatch(
      setBellPressedSnapshot({
        timestamp: new Date().toISOString(),
        count: jobList.length,
        diff:0
      })
    );
    setDiff(0)

  } catch (error) {
    console.error("BELL PRESSED ERROR:", error);
  }
};
 
  const handleLogout = () => {
      // Clear Redux state
      dispatch(logout());
  
      // Clear authentication cookie
      document.cookie = "auth=; path=/; max-age=0";
  
      // Go to login
      router.push("/login");
    };
  return (
    <JobSearchProvider key={email} userEmail={email}>
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-lg font-black text-white shadow-lg shadow-blue-200">
              J
            </div>
            <div>
              <p className="text-lg font-black tracking-tight text-slate-900">JobNest</p>
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-slate-500">
                career hub
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#jobs" className="transition hover:text-slate-900">
              Jobs
            </a>
            <a href="#companies" className="transition hover:text-slate-900">
              Companies
            </a>
            <a href="#services" className="transition hover:text-slate-900">
              Services
            </a>
            <Link href="/debugging" className="transition hover:text-slate-900">
              Learning
            </Link>
            <button onClick={handleLogout} className="transition hover:text-slate-900">
              Logout
            </button>
          </nav>

          <div className="flex items-center gap-3">
           
            <button className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-slate-300 transition hover:bg-slate-800" onClick={handleBellPressed}>
              <BellDot className="h-4 w-4" />
              Job Alerts:{diff}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
        <section className="rounded-[32px] bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 p-6 text-white shadow-[0_30px_80px_rgba(15,23,42,0.28)] sm:p-8 lg:p-12">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-100">
                <Sparkles className="h-3.5 w-3.5" />
                Trusted by 3.4k+ companies
              </span>
              <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight sm:text-5xl">
                Find your next role where ambition meets opportunity.
              </h1>
              <p className="mt-4 max-w-xl text-base text-slate-300 sm:text-lg">
                Search jobs, discover fast-growing companies, and apply to roles that match your career goals.
              </p>
            </div>

            <div className="grid min-w-[220px] gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-center justify-between gap-4 rounded-xl bg-white/5 px-3 py-2 text-sm">
                  <span className="text-slate-300">{stat.label}</span>
                  <span className="text-lg font-bold text-white">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          <JobSearchBar />
        </section>

  <JobSearchResults />

        <section id="companies" className="mt-14">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-700">Top companies</p>
              <h2 className="mt-2 text-3xl font-black text-slate-900">Trending employers</h2>
            </div>
            <button className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300">
              Browse all
            </button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {companyCards.map((company) => (
              <div key={company.name} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-base font-black text-slate-800">
                    {company.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-700">
                    {company.label}
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-bold text-slate-900">{company.name}</h3>
                <p className="mt-2 text-sm text-slate-500">{company.jobs}</p>
                <button className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                  Explore jobs
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">Career insights</p>
              <h2 className="mt-2 text-3xl font-black text-slate-900">Why professionals choose JobNest</h2>
              <p className="mt-3 text-base text-slate-600">
                Personalized job matches, fewer irrelevant applications, and a smoother hiring journey built for modern professionals.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {roleHighlights.map((item) => (
                <div key={item.title} className="rounded-2xl bg-slate-50 p-4">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{item.subtitle}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="mt-14">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">How it works</p>
              <h2 className="mt-2 text-3xl font-black text-slate-900">Your job search, simplified</h2>
            </div>
          </div>



          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                    0{index + 1}
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{step.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-600 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 font-black text-white">
              J
            </div>
            <span className="font-semibold text-slate-900">JobNest</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#jobs">Jobs</a>
            <a href="#companies">Companies</a>
            <a href="#services">Services</a>
            <Link href="/debugging">Learning</Link>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <CircleDollarSign className="h-4 w-4" />
            <span>Career growth starts here</span>
          </div>
        </div>
      </footer>
    </div>
    </JobSearchProvider>
  );
}
