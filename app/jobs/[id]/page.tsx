import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, CheckCircle2, MapPin, Share2, Star } from "lucide-react";
import { getJob, jobs } from "@/json/jobs";

export function generateStaticParams() {
  return jobs.map((job) => ({ id: job.id }));
}

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = getJob(id);
  if (!job) notFound();

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <a href="/" className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-lg font-black text-white">J</span><span className="text-lg font-black">JobNest</span></a>
          <a href="/login" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700">Login</a>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500"><ArrowLeft className="h-4 w-4" /> Back to jobs</a>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${job.accent} text-lg font-black text-white`}>{job.logo}</div>
              <div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{job.tag}</span><h1 className="mt-3 text-3xl font-black text-slate-900">{job.title}</h1><p className="mt-1 text-base font-semibold text-slate-600">{job.company}</p><div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500"><span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{job.location}</span><span className="inline-flex items-center gap-1.5"><BriefcaseBusiness className="h-4 w-4" />{job.type}</span><span>{job.experience}</span></div></div>
            </div>
            <div className="my-8 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Salary</p><p className="mt-1 font-bold text-slate-900">{job.salary}</p></div><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Posted</p><p className="mt-1 font-bold text-slate-900">{job.posted}</p></div><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Company rating</p><p className="mt-1 flex items-center gap-1 font-bold text-slate-900"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />4.8/5</p></div></div>
            <h2 className="text-xl font-bold text-slate-900">About this role</h2><p className="mt-3 leading-7 text-slate-600">{job.description} You will collaborate with talented peers, own meaningful outcomes, and have the support to do your best work.</p>
            <h2 className="mt-8 text-xl font-bold text-slate-900">Skills you&apos;ll use</h2><div className="mt-3 flex flex-wrap gap-2">{job.skills.map((skill) => <span key={skill} className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700">{skill}</span>)}</div>
            <h2 className="mt-8 text-xl font-bold text-slate-900">What you&apos;ll do</h2><ul className="mt-3 space-y-3 text-sm leading-6 text-slate-600">{["Partner with cross-functional teams to define and ship high-quality work.", "Use customer insights and data to make thoughtful decisions.", "Raise the quality bar through clear communication and iteration."].map((item) => <li key={item} className="flex gap-3"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-500" />{item}</li>)}</ul>
          </section>
          <aside className="space-y-5"><div className="sticky top-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><a href="/register" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 font-bold text-white hover:bg-slate-800">Apply now <ArrowRight className="h-4 w-4" /></a><button className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 px-5 py-3.5 font-bold text-slate-700"><Share2 className="h-4 w-4" />Share job</button><p className="mt-5 text-center text-xs text-slate-500">Create a free profile to apply in seconds.</p><a href="/register" className="mt-2 block text-center text-sm font-bold text-blue-700">Create profile</a></div><div className="rounded-3xl bg-gradient-to-br from-blue-600 to-violet-600 p-5 text-white"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-100">JobNest tip</p><p className="mt-3 text-lg font-bold">Complete your profile to get 3x more recruiter views.</p></div></aside>
        </div>
      </div>
    </main>
  );
}
