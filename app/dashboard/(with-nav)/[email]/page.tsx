
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowRight,
  BellDot,
  CheckCircle2,
  Download,
  FileText,
  LoaderCircle,
  Search,
  Trash2,
  UploadCloud,
  UserRound,
} from "lucide-react";


interface AppliedJob {
  _id: string;
  title: string;
  location: string;
  type: string;
  salary: string;
  experience: string;
  description: string;
  skills: string[];
  status: string; // "Application Sent"
  display: boolean;
  company: {
    _id: string;
    name: string;
    logo: string;
  };
  createdAt: string;
  updatedAt: string;
}


interface User {
  name: string;
  email: string;
  passwordHash: string;
  role: "candidate" | "recruiter";
  skills: string[];
  company: string;
}

const emptyUser: User = {
  name: "",
  email: "",
  passwordHash: "",
  role: "candidate",
  skills: [],
  company: "",
};

import { useSelector } from "react-redux";

import type { RootState } from "@/redux/store";
 
export default function DashboardPage() {
const params = useParams();
  const router = useRouter();

  const [user, setUser] = useState<User>(emptyUser);
  const [loading, setLoading] = useState(true);
  const [resumeName, setResumeName] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeDate, setResumeDate] = useState("");
  const [resumeError, setResumeError] = useState("");
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [email, setEmail] = useState<string>("");
  const [applications, setApplications] = useState<AppliedJob[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(true);
  const [applicationsError, setApplicationsError] = useState("");
  // Get logged-in user from Redux
  const user1 = useSelector((state: RootState) => state.auth.user);

  console.log("Redux user:", user1);

  useEffect(() => {
    // 1. Check params exists
    if (!params) {
      console.log("Params is missing");
      router.push("/login");
      return;
    }

    // 2. Check email exists
    if (!("email" in params)) {
      console.log("Email does not exist in params");
      router.push("/login");
      return;
    }

    // 3. Get email from params
    const rawEmail = params.email;

    // 4. Check email is string
    if (typeof rawEmail !== "string") {
      console.log("Email is not a string");
      router.push("/login");
      return;
    }

    // 5. Decode email
    const decodedEmail = decodeURIComponent(rawEmail);

    // 6. Check email is not empty after trim
    const trimmedEmail = decodedEmail.trim();

    if (!trimmedEmail) {
      console.log("Email is empty");
      router.push("/login");
      return;
    }

    // 7. Check email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      console.log("Invalid email format");
      router.push("/login");
      return;
    }

    console.log("Valid email:", trimmedEmail);
    
    const fetchUserData = async () => {
    try {
        const response = await fetch(
          `/api/dashboard?email=${encodeURIComponent(trimmedEmail)}`
        );

        const data = await response.json();

        if (!response.ok) {
          router.push("/login");
          return;
        }
        console.log(data.user)
        setUser(data.user);
        setEmail(trimmedEmail);
      } catch (error) {
        console.error("Verification error:", error);
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }
    if(trimmedEmail){
      fetchUserData();
    }

  },[params, router]);

  useEffect(() => {
    if (!email) return;

    const controller = new AbortController();
    async function fetchApplications() {
      setApplicationsLoading(true);
      setApplicationsError("");
try {
  const response = await fetch(
    `/api/dashboard/applications?email=${encodeURIComponent(email)}`,
    { signal: controller.signal }
  );
  console.log(response)
  const data = (await response.json()) as {
    jobs?: AppliedJob[];
    message?: string;
  };
console.log(data)
  if (!response.ok) {
    throw new Error(
      data.message ?? "Unable to load your applications."
    );
  }

  if (!Array.isArray(data.jobs)) {
    throw new Error(
      "The applications response was not in the expected format."
    );
  }

  setApplications(data.jobs);

  console.log(data.jobs);
      } catch (error) {
  if (
    error instanceof DOMException &&
    error.name === "AbortError"
  ) {
    return;
  }

  console.error("Error fetching applications:", error);
} finally {
        if (!controller.signal.aborted) setApplicationsLoading(false);
      }
    }

    void fetchApplications();
    return () => controller.abort();
  }, [email]);

  useEffect(() => {
    if (!email) return;

    const controller = new AbortController();
    async function fetchResume() {
      try {
        const response = await fetch(
          `/api/profileDetails/resume?email=${encodeURIComponent(email)}`,
          { signal: controller.signal },
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message ?? "Unable to load your resume.");
        }
        setResumeName(data.resumeFileName ?? "");
        setResumeUrl(data.resumeUrl ?? "");
        setResumeDate(
          data.resumeUploadedAt
            ? new Intl.DateTimeFormat("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }).format(new Date(data.resumeUploadedAt))
            : "",
        );
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Resume load error:", error);
        setResumeError(
          error instanceof Error ? error.message : "Unable to load your resume.",
        );
      }
    }

    void fetchResume();
    return () => controller.abort();
  }, [email]);

  if (loading) {
    return <h2>Checking user...</h2>;
  }

  const handleLogout = () => {
    document.cookie = "auth=; path=/; max-age=0";
    router.push("/login");
  };

  function openResumePicker() {
    document.getElementById("resume-upload")?.click();
  }

  async function handleResumeChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    setResumeError("");

    if (!file) {
      return;
    }

    const allowedExtensions = [".pdf", ".doc", ".docx", ".rtf"];
    const fileExtension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();

    if (!allowedExtensions.includes(fileExtension)) {
      setResumeError("Unsupported file type. Please upload a PDF, DOC, DOCX, or RTF file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setResumeError("File is too large. Your resume must be 2 MB or smaller.");
      return;
    }

    setIsUploadingResume(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      formData.set("email", email);

      const response = await fetch("/api/profileDetails/resume", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Unable to upload your resume.");
      }

      setResumeName(data.resumeFileName);
      setResumeUrl(data.resumeUrl);
      setResumeDate(
        new Intl.DateTimeFormat("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }).format(new Date(data.resumeUploadedAt)),
      );
    } catch (error) {
      console.error("Resume upload error:", error);
      setResumeError(
        error instanceof Error ? error.message : "Unable to upload your resume.",
      );
    } finally {
      setIsUploadingResume(false);
    }
  }

  async function deleteResume() {
    setResumeError("");
    setIsUploadingResume(true);
    try {
      const response = await fetch(
        `/api/profileDetails/resume?email=${encodeURIComponent(email)}`,
        { method: "DELETE" },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Unable to delete your resume.");
      }
      setResumeName("");
      setResumeUrl("");
      setResumeDate("");
    } catch (error) {
      console.error("Resume delete error:", error);
      setResumeError(
        error instanceof Error ? error.message : "Unable to delete your resume.",
      );
    } finally {
      setIsUploadingResume(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100">


      
      {/* <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-lg font-black text-white">
              J
            </span>
            <span className="text-lg font-black">JobNest</span>
          </a>
          <div className="flex items-center gap-4 text-sm font-semibold text-slate-600">
            <button onClick={handleLogout}>
      Logout
    </button>
            <BellDot className="h-5 w-5" />
            <span className="hidden sm:block">{user.name}</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
              AS
            </div>
          </div>
        </div>
      </header> */}



      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            Candidate dashboard
          </p>
          <h1 className="mt-2 text-3xl font-black text-slate-900">
            Good morning, {user.email}
          </h1>
          <p className="mt-2 text-slate-500">
            Keep your profile fresh and stay close to your next opportunity.
          </p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">

          <button onClick={()=>router.push(`/dashboard/jobs/${user.email}`)} style={{backgroundColor:"blue",color:"black"}}> Jobs For You</button>

          <button
            type="button"
            onClick={() => router.push(`/dashboard/profileDetails/${encodeURIComponent(email)}`)}
            className="w-full rounded-3xl bg-gradient-to-br from-slate-900 to-blue-900 p-5 text-left text-white"
          >
            <p className="text-sm text-blue-100">Profile strength</p>
            <p className="mt-2 text-4xl font-black">72%</p>
            <div className="mt-4 h-2 rounded-full bg-white/20">
              <div className="h-2 w-[72%] rounded-full bg-emerald-400" />
            </div>
            <p className="mt-3 text-xs text-blue-100">
              Add your resume to reach 90%
            </p>
          </button>

          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Applications</p>
            <p className="mt-2 text-4xl font-black text-slate-900">{applications.length}</p>
            <p className="mt-3 text-xs font-semibold text-emerald-600">
              submitted applications
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Recruiter views</p>
            <p className="mt-2 text-4xl font-black text-slate-900">24</p>
            <p className="mt-3 text-xs font-semibold text-blue-600">
              3 new this week
            </p>
          </div>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Application tracker
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Your latest applications
                </p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {applicationsError ? (
                <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">
                  {applicationsError}
                </p>
              ) : applicationsLoading ? (
                <p role="status" className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                  Loading your applications…
                </p>
              ) : applications.length === 0 ? (
                <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                  You haven&apos;t applied to any jobs yet.
                </p>
              ) : applications.map((job) => (
  <div key={job._id}>
    <h2>{job.title}</h2>
    <p>{job.company?.name}</p>
    <p>{job.status}</p>
    <p>{job.display ? "Visible" : "Hidden"}</p>
  </div>
))}
            </div>
          </section>
          <aside className="space-y-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              <h2 className="text-xl font-bold text-slate-900">
                Quick actions
              </h2>
              <div className="mt-4 grid gap-2">
                <a
                  href="/jobs/senior-frontend-engineer"
                  className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-700"
                >
                  <Search className="h-4 w-4 text-blue-600" /> Find matching
                  jobs <ArrowRight className="ml-auto h-4 w-4" />
                </a>

                






                <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">Resume</h2>
                      <p className="mt-1 text-sm text-slate-500">Keep your latest resume ready for recruiters.</p>
                    </div>
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>

                  {resumeName ? (
                    <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">{resumeName}</p>
                          {resumeDate ? <p className="mt-1 text-xs text-slate-500">Uploaded on {resumeDate}</p> : null}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <a href={resumeUrl} aria-label="Download resume" className="rounded-xl p-2 text-slate-500 transition hover:bg-white hover:text-blue-600">
                          <Download className="h-4 w-4" />
                        </a>
                        <button type="button" aria-label="Delete resume" onClick={deleteResume} disabled={isUploadingResume} className="rounded-xl p-2 text-slate-500 transition hover:bg-white hover:text-red-600 disabled:opacity-60">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">No resume uploaded yet.</p>
                  )}

                  <input
                    id="resume-upload"
                    type="file"
                    accept=".pdf,.doc,.docx,.rtf,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/rtf"
                    onChange={handleResumeChange}
                    className="hidden"
                  />
                  <div className="mt-4 rounded-2xl border-2 border-dashed border-slate-300 p-6 text-center">
                    <UploadCloud className="mx-auto h-7 w-7 text-blue-600" />
                    <button type="button" onClick={openResumePicker} disabled={isUploadingResume} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
                      {isUploadingResume ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                      {isUploadingResume ? "Uploading..." : "Update resume"}
                    </button>
                    <p className="mt-3 text-xs text-slate-500">Supported formats: doc, docx, rtf, pdf, upto 2 MB</p>
                  </div>
                  {resumeError ? <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{resumeError}</p> : null}
                </section>














                <button type="button" onClick={() => router.push(`/dashboard/profileDetails/${encodeURIComponent(email)}`)} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 text-sm font-semibold text-slate-700">
                  <UserRound className="h-4 w-4 text-blue-600" /> Edit profile{" "}
                  <ArrowRight className="ml-auto h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="rounded-3xl bg-emerald-50 p-5">
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              <h3 className="mt-3 font-bold text-emerald-900">
                You&apos;re on track
              </h3>
              <p className="mt-1 text-sm leading-6 text-emerald-800">
                Your profile is getting noticed. Apply to two more relevant jobs
                this week.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
