"use client";
import { useState } from "react";
import Link from "next/link";

const stop = new Set("the and for with you your are our will from this that have has job role work years experience required preferred ability skills responsibilities strong knowledge including using team working looking must good can".split(" "));
function keywords(text: string) {
  return [...new Set((text.toLowerCase().match(/[a-z][a-z0-9+#.-]*/g) ?? []).map(w => w.replace(/[.-]+$/, "")).filter(w => w.length > 1 && !stop.has(w)))];
}
export default function CareerStudio() {
  const [resume, setResume] = useState("");
  const [description, setDescription] = useState("");
  const [result, setResult] = useState<{score:number; matched:string[]; missing:string[]} | null>(null);
  function analyze() {
    const target = keywords(description);
    const source = new Set(keywords(resume));
    const matched = target.filter(w => source.has(w));
    setResult({score: target.length ? Math.round(matched.length / target.length * 100) : 0, matched, missing:target.filter(w => !source.has(w))});
  }
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between p-5"><Link href="/" className="text-xl font-black text-indigo-700">JobNest</Link><Link href="/" className="text-sm font-semibold">Back to jobs</Link></div></header>
      <div className="mx-auto max-w-6xl space-y-8 p-5 sm:p-10">
        <section className="rounded-3xl bg-slate-900 p-8 text-white"><p className="text-sm font-semibold text-indigo-300">CAREER STUDIO</p><h1 className="mt-3 text-4xl font-bold">Make your next application stronger.</h1><p className="mt-3 text-slate-300">Compare your resume with a job description before applying.</p></section>
        <form onSubmit={e => {e.preventDefault(); analyze();}} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="block rounded-2xl border bg-white p-5 font-semibold">Resume text<textarea required maxLength={20000} rows={12} value={resume} onChange={e=>{setResume(e.target.value);setResult(null);}} placeholder="Paste your resume here" className="mt-3 block w-full rounded-xl border border-slate-300 p-3 text-sm font-normal"/></label>
            <label className="block rounded-2xl border bg-white p-5 font-semibold">Job description<textarea required maxLength={20000} rows={12} value={description} onChange={e=>{setDescription(e.target.value);setResult(null);}} placeholder="Paste the target job description" className="mt-3 block w-full rounded-xl border border-slate-300 p-3 text-sm font-normal"/></label>
          </div>
          <button disabled={!resume.trim() || !description.trim()} className="rounded-xl bg-indigo-700 px-6 py-3 font-semibold text-white disabled:opacity-50">Analyze keyword match</button>
          <p className="text-sm text-slate-600">Free, browser-only keyword comparison. Your text is not sent to a server. This is not an AI model or an employer ATS score.</p>
        </form>
        {result && <section aria-live="polite" className="space-y-5 rounded-3xl border bg-white p-6"><h2 className="text-2xl font-bold">Keyword coverage: {result.score}%</h2><progress className="w-full" max={100} value={result.score}/><h3 className="font-semibold">Matched keywords</h3><p className="break-words text-emerald-800">{result.matched.join(", ") || "None"}</p><h3 className="font-semibold">Keywords to review</h3><p className="break-words text-slate-700">{result.missing.join(", ") || "None"}</p><p className="text-sm text-slate-600">Add relevant terms only if they accurately describe your experience. Coverage does not measure qualifications or hiring probability.</p></section>}
      </div>
    </main>
  );
}
