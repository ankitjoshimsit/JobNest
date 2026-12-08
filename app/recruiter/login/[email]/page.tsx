"use client"
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  CheckCircle2,
  Plus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import { useEffect, useState,useRef } from "react";
import { logout } from "@/redux/slices/authRecruiter";
import { useSelector, useDispatch } from "react-redux";
// import SearchCandidate from "@/components/SearchCandidates";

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
  status: string;
  display: boolean;
  appliedBy: string[];
};

export default function RecruiterPage() {
  const { email: emailParam } = useParams<{ email: string }>();
  let email = emailParam;
  console.log(email)
  try {
    email = decodeURIComponent(emailParam);
  } catch (error) {
    if (!(error instanceof URIError)) throw error;
  }
  // const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // const router = useRouter();
  const router = useRouter();
  const [recruiterId, setRecruiterId] = useState("");
  const [recruiterName, setRecruiterName] = useState("");
  const [recruiterApplies, setRecruiterApplies] = useState("");
  const [requiredJobs, setRequiredJobs] = useState<RecruiterJob[]>([]);
  const [recruiterError, setRecruiterError] = useState("");
  const [jobsError, setJobsError] = useState("");
  const [jobToDelete, setJobToDelete] = useState<RecruiterJob | null>(null);
  const [isDeletingJob, setIsDeletingJob] = useState(false);
  const [deleteJobError, setDeleteJobError] = useState("");
  const [isLoadingRecruiter, setIsLoadingRecruiter] = useState(true);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const [totalApplicants,setTotalApplicants]=useState(0)
  const [search,setSearch]=useState("")
  const inputRef = useRef<HTMLInputElement>(null);
const dispatch = useDispatch();
  useEffect(() => {
    const controller = new AbortController();

    async function getRecruiter() {
      try {
        //  console.log("1")
        const response = await fetch(
          `/api/recruiter/login?email=${encodeURIComponent(email)}`,
          { signal: controller.signal },
        );
        console.log(response)
        const data = await response.json();
         console.log("11")
        if (!response.ok) {
          throw new Error(data.message || "Unable to load recruiter details.");
        }
        if (!data.recruiter._id) {
          throw new Error("Recruiter ID is missing.");
        }
        console.log("RECRUITER DETAILS FETCHED:", data);
         console.log("111")
        setRecruiterId(data.recruiter._id);
        setRecruiterName(data.recruiter.fullName);
         console.log("1111")
        setRecruiterApplies(data.recruiter.appliedBy ? `${data.recruiter.appliedBy.length}` : "");

      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("RECRUITER DETAILS FETCH ERROR:", error);
        setRecruiterError(
          error instanceof Error ? error.message : "Unable to load recruiter details.",
        );
      } finally {
        if (!controller.signal.aborted) setIsLoadingRecruiter(false);
      }
    }

    if (email) getRecruiter();
    return () => controller.abort();
  }, [email]);

  useEffect(() => {
    if (!recruiterId) return;

    const controller = new AbortController();
    console.log(recruiterId)
    async function getJobs() {
      setIsLoadingJobs(true);
      setJobsError("");
      console.log("2")
      try {
        const response = await fetch(
          `/api/jobs?postedBy=${encodeURIComponent(recruiterId)}`,
          { signal: controller.signal },
        );
        console.log(response)
        const data = await response.json();
         console.log(data)
          console.log(data.jobs)
         console.log("2222222")
        if (!response.ok) {
          throw new Error(data.message || "Unable to load jobs.");
        }
        setRequiredJobs(data.jobs);
        const total = data.jobs.reduce((acc:number, job:RecruiterJob) => {
  return acc + job.appliedBy?.length;
}, 0); 
        setTotalApplicants(total)
        console.log("RECRUITER JOBS FETCHED:", data.jobs);
         console.log("2")
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("RECRUITER JOBS FETCH ERROR:", error);
        setJobsError(error instanceof Error ? error.message : "Unable to load jobs.");
      } finally {
        if (!controller.signal.aborted) setIsLoadingJobs(false);
      }
    }

    getJobs();
    return () => controller.abort();
  }, [recruiterId]);

const handleButton = () => {
  const searchValue = inputRef.current?.value.trim();

  if (!searchValue) return;

  router.push(
    `/recruiter/login/${encodeURIComponent(email)}/matchedUserProfiles?search=${encodeURIComponent(searchValue)}`
  );
};

  
  const handleLogout = async () => {
  try {
    await fetch("/api/recruiter/logout", {
      method: "POST",
    });

    dispatch(logout());

    router.push("/recruiter/login");
    router.refresh();
  } catch (error) {
    console.error("Logout failed:", error);
  }
};

  const confirmDeleteJob = async () => {
    if (!jobToDelete || !email) return;

    setIsDeletingJob(true);
    setDeleteJobError("");
    try {
      const response = await fetch("/api/jobs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: jobToDelete._id, recruiterEmail: email }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to delete this job.");
      }

      setRequiredJobs((jobs) => jobs.filter((job) => job._id !== jobToDelete._id));
      setJobToDelete(null);
    } catch (error) {
      console.error("JOB DELETE ERROR:", error);
      setDeleteJobError(
        error instanceof Error ? error.message : "Unable to delete this job.",
      );
    } finally {
      setIsDeletingJob(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100">
      <h1>{recruiterApplies}</h1>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-lg font-black text-white">
              J
            </span>
            <span className="text-lg font-black">JobNest</span>
          </Link>
          <h1>{recruiterName}</h1>
          {/* <SearchCandidate />
           */}
            <input
        ref={inputRef}
        type="email"
        placeholder="Enter user email"
      />

      <button onClick={handleButton} disabled={loading}>
        {loading ? "Searching..." : "Search"}
      </button>

      {error && <p>{error}</p>}
          <button onClick={handleLogout}>
            LogOut
          </button>
          <Link href="/" className="text-sm font-semibold text-slate-600">
            Back to candidate site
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
          <button onClick={() => router.push(`/recruiter/login/postJob/${encodeURIComponent(email)}`)} style={{backgroundColor:"black",color:"white"}}>POST JOB</button>
          
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-4">
          {[
            { label: "Active jobs", value: requiredJobs.length, icon: BriefcaseBusiness },
            { label: "Applicants", value: totalApplicants, icon: Users },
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
              {isLoadingRecruiter && <p>Loading recruiter details...</p>}
              {recruiterError && <p role="alert">{recruiterError}</p>}
              {isLoadingJobs && <p>Loading your jobs...</p>}
              {jobsError && <p role="alert">{jobsError}</p>}
              {!isLoadingJobs && !jobsError && requiredJobs.length === 0 && (
                <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                  You have not posted any jobs yet.
                </p>
              )}
              {requiredJobs.map((job) => (
                <article key={job._id} className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900">{job.title}</h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {job.company?.name ?? "Company"} · {job.location}
                      </p>
                    </div>
                    <span className="w-fit rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold capitalize text-emerald-700">
                      {job.status}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-slate-700">
                    {job.type} · {job.salary} · {job.experience}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                    {job.description}
                  </p>
                  <button>
                    {job.appliedBy?.length} 
                  </button>
                  <p>
                    <button onClick={() => router.push(`/recruiter/login/jobApplicants/${encodeURIComponent(job._id)}`)}>View Applicants</button>
                  </p>
                  <p>
                    
<button
  onClick={() =>
    router.push(
      `/recruiter/login/editJob/${encodeURIComponent(job._id)}?email=${encodeURIComponent(email)}`
    )
  }
>
  Edit Job
</button>
                  </p>
                  <p>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteJobError("");
                        setJobToDelete(job);
                      }}
                    >
                      Delete Job
                    </button>
                  </p>
                  {job.skills.length > 0 && (
                    <p className="mt-3 text-xs text-slate-500">
                      Skills: {job.skills.join(", ")}
                    </p>
                  )}
                </article>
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
      {jobToDelete ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isDeletingJob) {
              setJobToDelete(null);
              setDeleteJobError("");
            }
          }}
        >
          <section
            aria-labelledby="delete-job-title"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            role="dialog"
          >
            <h2 id="delete-job-title" className="text-lg font-bold text-slate-900">
              Are you sure you want to delete?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              This will permanently delete “{jobToDelete.title}”.
            </p>
            {deleteJobError ? (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {deleteJobError}
              </p>
            ) : null}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeletingJob}
                onClick={() => {
                  setJobToDelete(null);
                  setDeleteJobError("");
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingJob}
                onClick={confirmDeleteJob}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {isDeletingJob ? "Deleting..." : "Delete"}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}
