"use client";

import {
  ArrowRight,
  BriefcaseBusiness,
  MapPin,
  Search,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
// import { setCurrentJobsSnapshot } from "@/redux/slices/currentJobsSlice";
// import setAutoRefreshSnapshot from "@/redux/slices/currentJobsSlice";
import { setAutoRefreshSnapshot } from "@/redux/slices/currentJobsSlice";
interface JobSearchResultsProps {
  hasEmail: "yes" | "no";
}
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
  display?: boolean;
};

type JobSearchContextValue = {
  jobs: RecruiterJob[];
  filteredJobs: RecruiterJob[];
   hasEmail: boolean;
  userEmail?: string;
  isLoading: boolean;
  loadError: string | null;
  query: string;
  location: string;
  experience: string;
  selectedQuickFilters: string[];
  selectedExperienceLevels: string[];
  selectedJobTypes: string[];

  setQuery: (value: string) => void;
  setLocation: (value: string) => void;
  setExperience: (value: string) => void;

  toggleQuickFilter: (value: string) => void;
  toggleExperienceLevel: (value: string) => void;
  toggleJobType: (value: string) => void;

  resetFilters: () => void;

  updateJobDisplayNew: (jobId: string) => Promise<void>;
};

const quickFilters = [
  "Remote",
  "Hybrid",
  "Engineering",
  "Product",
  "Design",
  "Sales",
];

const experienceLevels = ["0-2 yrs", "2-5 yrs", "5-8 yrs", "8+ yrs"];

const jobTypes = [
  "Full Time",
  "Contract",
  "Internship",
  "Part Time",
  "Remote",
];

const experienceRanges = [
  { label: "0-2 yrs", min: 0, max: 2 },
  { label: "2-5 yrs", min: 2, max: 5 },
  { label: "5-8 yrs", min: 5, max: 8 },
  { label: "8+ yrs", min: 8, max: Number.POSITIVE_INFINITY },
];

const JobSearchContext = createContext<JobSearchContextValue | null>(null);

function useJobSearch() {
  const context = useContext(JobSearchContext);

  if (!context) {
    throw new Error(
      "Job search controls must be used inside JobSearchProvider.",
    );
  }

  return context;
}

function getExperienceRange(value: string) {
  const rangeMatch = value.match(
    /(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)/i,
  );

  if (rangeMatch) {
    return {
      min: Number(rangeMatch[1]),
      max: Number(rangeMatch[2]),
    };
  }

  const openRangeMatch = value.match(/(\d+(?:\.\d+)?)\s*\+/);

  if (openRangeMatch) {
    return {
      min: Number(openRangeMatch[1]),
      max: Number.POSITIVE_INFINITY,
    };
  }

  const numberMatch = value.match(/\d+(?:\.\d+)?/);

  if (numberMatch) {
    const years = Number(numberMatch[0]);

    return {
      min: years,
      max: years,
    };
  }

  if (/fresher|entry|junior/i.test(value)) {
    return {
      min: 0,
      max: 2,
    };
  }

  return null;
}

function matchesExperienceLevel(
  experience: string,
  level: string,
) {
  const jobRange = getExperienceRange(experience);

  const selectedRange = experienceRanges.find(
    (range) => range.label === level,
  );

  if (jobRange && selectedRange) {
    return (
      jobRange.max >= selectedRange.min &&
      jobRange.min <= selectedRange.max
    );
  }

  return experience
    .toLowerCase()
    .includes(level.toLowerCase().replace(" yrs", ""));
}

function matchesExperienceSearch(
  experience: string,
  query: string,
) {
  if (experience.toLowerCase().includes(query)) {
    return true;
  }

  const requestedYears = Number.parseFloat(query);

  const range = getExperienceRange(experience);

  return (
    Number.isFinite(requestedYears) &&
    range !== null &&
    requestedYears >= range.min &&
    requestedYears <= range.max
  );
}

export function JobSearchProvider({
  children,
  userEmail,
}: {
  children: ReactNode;
  userEmail?: string;
}) {
   const a = useSelector(
        (state: RootState) => state.currentJobs.jobsCountAtAutoRefresh,
      );
      const b= useSelector(
        (state:RootState)=>state.currentJobs.jobsCountAtBellPressed
      )
      // console.log(a,b)

  const [hasEmail, setHasEmail] = useState<boolean>(false);
  const router = useRouter();
  const [jobs, setJobs] = useState<RecruiterJob[]>([]);
  const email = userEmail?.trim().toLowerCase() ?? "";
  const dispatch = useDispatch<AppDispatch>();
  const [isLoading, setIsLoading] = useState(true);

  const [loadError, setLoadError] =
    useState<string | null>(null);

  const [query, setQuery] = useState("");

  const [location, setLocation] = useState("");

  const [experience, setExperience] = useState("");

  const [selectedQuickFilters, setSelectedQuickFilters] =
    useState<string[]>([]);

  const [selectedExperienceLevels, setSelectedExperienceLevels] =
    useState<string[]>([]);

  const [selectedJobTypes, setSelectedJobTypes] =
    useState<string[]>([]);

    
  // useEffect(() => {
  //   if (!email) return;

  //   try {
  //     const storedSnapshot = window.localStorage.getItem(`currentJobs:${email}`);
  //     if (!storedSnapshot) return;

  //     const snapshot: unknown = JSON.parse(storedSnapshot);
  //     if (
  //       typeof snapshot === "object" &&
  //       snapshot !== null &&
  //       "count" in snapshot &&
  //       "lastReloadAt" in snapshot &&
  //       "userEmail" in snapshot &&
  //       typeof snapshot.userEmail === "string" &&
  //       snapshot.userEmail === email &&
  //       typeof snapshot.count === "number" &&
  //       Number.isSafeInteger(snapshot.count) &&
  //       snapshot.count >= 0 &&
  //       typeof snapshot.lastReloadAt === "string" &&
  //       !Number.isNaN(Date.parse(snapshot.lastReloadAt))
  //     ) {
  //       dispatch(
  //         setCurrentJobsSnapshot({
  //           userEmail: email,
  //           count: snapshot.count,
  //           lastReloadAt: snapshot.lastReloadAt,
  //         }),
  //       );
  //     }
  //   } catch (error) {
  //     console.error("Unable to restore this user's current jobs snapshot:", error);
  //   }
  // }, [dispatch, email]);

  useEffect(() => {
    const controller = new AbortController();

  async function loadJobs() {
  try {
    const response = await fetch(
  email
    ? `/api/jobs?email=${encodeURIComponent(email)}`
    : "/api/jobs",
  {
    signal: controller.signal,
  }
);

const data: {
  jobs?: RecruiterJob[];
  hasEmail?: boolean;
  message?: string;
} = await response.json();

if (!response.ok) {
  throw new Error(
    data.message || "Unable to load jobs."
  );
}

if (!Array.isArray(data.jobs)) {
  throw new Error(
    "The jobs response was not in the expected format."
  );
}

// Update jobs
setJobs(data.jobs);

// Receive hasEmail from backend
setHasEmail(data.hasEmail ?? false);

console.log("Jobs:", data.jobs);
console.log("Has Email:", data.hasEmail);
    // Update Redux whenever a reload/auto-refresh gets the latest jobs
    dispatch(
      setAutoRefreshSnapshot({
        timestamp: new Date().toISOString(),
        count: data.jobs.length,
        diff:a-b
      })
    );



    setLoadError(null);

  } catch (error) {
    if (controller.signal.aborted) return;

    const message =
      error instanceof Error
        ? error.message
        : "Unable to load jobs.";

    console.error("JOB SEARCH FETCH ERROR:", error);

    setLoadError(message);

  } finally {
    if (!controller.signal.aborted) {
      setIsLoading(false);
    }
  }
}

    void loadJobs();

     const interval = setInterval(() => {
    void loadJobs()
    }, 50000);

  // Single cleanup function
  return () => {
    controller.abort();
    clearInterval(interval);
  };
  }, [dispatch, email]);

//   async function updateJobDisplayNew(jobId: string) : Promise<void> {
//   try {
//     const response = await fetch(
//     `/api/jobs/apply?email=${encodeURIComponent(email)}&jobId=${encodeURIComponent(jobId)}`,
//     {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//     }
//   );
//     console.log(response)
//     const result = await response.json();

//     console.log("Job application result:", result);

//     if (!response.ok) {
//       throw new Error(result.message || result.error || "Failed to apply for job.");
//     }

//     setJobs((prevJobs) =>
//       prevJobs.map((job) =>
//         job._id === jobId
//           ? { ...job, display: !job.display }
//           : job
//       )
//     );

//     console.log("Job application response:", result);
//   } catch (error) {
//     console.log("Error applying for job:", error);
//   }
// }

async function updateJobDisplayNew(jobId: string): Promise<void> {
  try {
    if (!email) {
      throw new Error("Sign in before applying for a job.");
    }

    const response = await fetch(
      `/api/jobs/applyNew?email=${encodeURIComponent(email)}&jobId=${encodeURIComponent(jobId)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }
    );

    const result = await response.json();
    console.log("Job application result:", result);
    if (!response.ok) {
      throw new Error(result.message || result.error || "Failed to update application.");
    }
    setJobs((prevJobs) =>
      prevJobs.map((job) =>
        job._id === jobId
          ? { ...job, display: result.display }
          : job
      )
    );  
    // router.push(`/dashboard/${encodeURIComponent(email)}`);
  } catch (error) {
    console.error("Error applying for job:", error);
    setLoadError(
      error instanceof Error ? error.message : "Failed to apply for job.",
    );
  }
}

  const filteredJobs = useMemo(() => {
    const normalizedQuery =
      query.trim().toLowerCase();

    const normalizedLocation =
      location.trim().toLowerCase();

    const normalizedExperience =
      experience.trim().toLowerCase();

    return jobs.filter((job) => {
      const searchableText = [
        job.title,
        job.company?.name ?? "",
        job.description,
        job.type,
        job.location,
        ...(job.skills ?? []),
      ]
        .join(" ")
        .toLowerCase();

      const normalizedJobLocation = [
        job.location,
        job.description,
        job.title,
        job.type,
      ]
        .join(" ")
        .toLowerCase();

      if (
        normalizedQuery &&
        !searchableText.includes(normalizedQuery)
      ) {
        return false;
      }

      if (
        normalizedLocation &&
        !job.location
          .toLowerCase()
          .includes(normalizedLocation)
      ) {
        return false;
      }

      if (
        normalizedExperience &&
        !matchesExperienceSearch(
          job.experience,
          normalizedExperience,
        )
      ) {
        return false;
      }

      if (
        selectedQuickFilters.length > 0 &&
        !selectedQuickFilters.some((filter) =>
          filter === "Remote" || filter === "Hybrid"
            ? normalizedJobLocation.includes(
                filter.toLowerCase(),
              )
            : searchableText.includes(
                filter.toLowerCase(),
              ),
        )
      ) {
        return false;
      }

      if (
        selectedExperienceLevels.length > 0 &&
        !selectedExperienceLevels.some((level) =>
          matchesExperienceLevel(
            job.experience,
            level,
          ),
        )
      ) {
        return false;
      }

      if (
        selectedJobTypes.length > 0 &&
        !selectedJobTypes.some((type) =>
          type === "Remote"
            ? job.type.toLowerCase() === "remote" ||
              normalizedJobLocation.includes("remote")
            : job.type.toLowerCase() ===
              type.toLowerCase(),
        )
      ) {
        return false;
      }

      return true;
    });
  }, [
    experience,
    jobs,
    location,
    query,
    selectedExperienceLevels,
    selectedJobTypes,
    selectedQuickFilters,
  ]);
  console.log(filteredJobs[0]?.display)
  // console.log(filteredJobs[0].display)

  function toggleValue(
    value: string,
    values: string[],
    update: (next: string[]) => void,
  ) {
    update(
      values.includes(value)
        ? values.filter(
            (current) => current !== value,
          )
        : [...values, value],
    );
  }

  function resetFilters() {
    setQuery("");
    setLocation("");
    setExperience("");
    setSelectedQuickFilters([]);
    setSelectedExperienceLevels([]);
    setSelectedJobTypes([]);
  }

  const contextValue: JobSearchContextValue = {
    jobs,
    filteredJobs,
    hasEmail,
    userEmail: email || undefined,
    isLoading,
    loadError,

    query,
    location,
    experience,

    selectedQuickFilters,
    selectedExperienceLevels,
    selectedJobTypes,

    setQuery,
    setLocation,
    setExperience,

    toggleQuickFilter: (value) =>
      toggleValue(
        value,
        selectedQuickFilters,
        setSelectedQuickFilters,
      ),

    toggleExperienceLevel: (value) =>
      toggleValue(
        value,
        selectedExperienceLevels,
        setSelectedExperienceLevels,
      ),

    toggleJobType: (value) =>
      toggleValue(
        value,
        selectedJobTypes,
        setSelectedJobTypes,
      ),

    resetFilters,

    updateJobDisplayNew,
  };

  return (
    <JobSearchContext.Provider value={contextValue}>
      {children}
    </JobSearchContext.Provider>
  );
}

export function JobSearchBar() {
  const {
    query,
    location,
    experience,
    selectedQuickFilters,

    setQuery,
    setLocation,
    setExperience,

    toggleQuickFilter,
  } = useJobSearch();

  function handleSearch(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    document
      .getElementById("jobs")
      ?.scrollIntoView({
        behavior: "smooth",
      });
  }

  
  return (
    <div className="mt-8 rounded-3xl border border-white/10 bg-white/8 p-3 shadow-2xl shadow-slate-900/20 backdrop-blur">
            <form
        onSubmit={handleSearch}
        className="grid gap-3 lg:grid-cols-[1.3fr_1fr_0.7fr_auto]"
      >
          <label className="flex items-center gap-3 rounded-2xl bg-slate-950/40 px-4 py-3 text-slate-300">
          <Search className="h-4 w-4 text-blue-200" />

          <input
            aria-label="Search jobs, skills, or companies"
            placeholder="Search jobs, skills, companies"
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
          />
        </label>


        <label className="flex items-center gap-3 rounded-2xl bg-slate-950/40 px-4 py-3 text-slate-300">
          <MapPin className="h-4 w-4 text-blue-200" />

          <input
            aria-label="Location"
            placeholder="Location"
            value={location}
            onChange={(event) =>
              setLocation(event.target.value)
            }
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
          />
        </label>

 <label className="flex items-center gap-3 rounded-2xl bg-slate-950/40 px-4 py-3 text-slate-300">
          <BriefcaseBusiness className="h-4 w-4 text-blue-200" />

          <input
            aria-label="Experience"
            placeholder="Experience"
            value={experience}
            onChange={(event) =>
              setExperience(event.target.value)
            }
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
          />
        </label>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-400"
        >
          Search

          <ArrowRight className="h-4 w-4" />
        </button>
        <div className="mt-4 flex flex-wrap gap-2">
        {quickFilters.map((filter) => {
          const isSelected =
            selectedQuickFilters.includes(filter);

          return (
            <button
              key={filter}
              type="button"
              aria-pressed={isSelected}
              onClick={() =>
                toggleQuickFilter(filter)
              }
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                isSelected
                  ? "border-blue-300 bg-blue-500/30 text-white"
                  : "border-white/10 bg-white/5 text-slate-200 hover:border-white/20 hover:bg-white/10"
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>
      </form>




    </div>
  );
}

export function JobSearchResults()
{
  const {
    filteredJobs,
    hasEmail,
    userEmail,

    isLoading,
    loadError,

    selectedExperienceLevels,
    selectedJobTypes,

    toggleExperienceLevel,
    toggleJobType,

    resetFilters,

    updateJobDisplayNew,
  } = useJobSearch();
  const dispatch = useDispatch<AppDispatch>();
  const currentJobsSnapshot = useSelector(
    (state: RootState) => state.currentJobs,
  );
  const recordedSnapshotForEmail = useRef<string | null>(null);

//   useEffect(() => {
//   if (
//     isLoading ||
//     loadError ||
//     !userEmail
//   ) {
//     return;
//   }

//   const snapshot = {
//     userEmail,
//     count: filteredJobs.length,
//     lastReloadAt: new Date().toISOString(),
//   };

//   dispatch(setCurrentJobsSnapshot(snapshot));

//   try {
//     window.localStorage.setItem(
//       `currentJobs:${userEmail}`,
//       JSON.stringify(snapshot)
//     );
//   } catch (error) {
//     console.error(
//       "Unable to save this user's current jobs snapshot:",
//       error
//     );
//   }
// }, [
//   dispatch,
//   filteredJobs.length,
//   isLoading,
//   loadError,
//   userEmail,
// ]);
  const isCurrentUserSnapshot =
    userEmail === currentJobsSnapshot.userEmail;
  const displayedJobsCount = isCurrentUserSnapshot
    ? currentJobsSnapshot.count
    : filteredJobs.length;
  const displayedLastReloadAt = isCurrentUserSnapshot
    ? currentJobsSnapshot.lastReloadAt
    : null;

  return (
    <section
      id="jobs"
      className="mt-10 grid scroll-mt-24 gap-6 lg:grid-cols-[1.35fr_0.65fr]"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
              Recommended
            </p>

            <h2 className="mt-2 text-3xl font-black text-slate-900">
              Best jobs for you
            </h2>

            <p
              className="mt-1 text-sm text-slate-500"
              aria-live="polite"
            >
              {isLoading
                ? "Loading jobs…"
                : `${displayedJobsCount} ${
                    displayedJobsCount === 1 ? "job" : "jobs"
                  } found`}
            </p>
            {userEmail && displayedLastReloadAt && (
              <p className="mt-1 text-xs text-slate-400">
                Last dashboard reload: {new Date(displayedLastReloadAt).toLocaleString()}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
          >
            View all
          </button>
        </div>

        {loadError ? (
          <p
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700"
          >
            {loadError}
          </p>
        ) : isLoading ? (
          <div
            role="status"
            className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500"
          >
            Loading jobs…
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-bold text-slate-900">
              No matching jobs found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try a different search or reset your filters.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 text-sm font-bold text-sky-700 hover:text-sky-800"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5">
            {filteredJobs.map((job) => (
              <article
                key={job._id}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-sm font-black text-white shadow-lg">
                      {job.company?.name
                        ?.slice(0, 2)
                        .toUpperCase() ?? "JN"}
                        {String(job.display)}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl font-bold text-slate-900">
                          {job.title}
                        </h3>

                        <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                          {job.status}
                        </span>
                      </div>

                      <p className="mt-1 text-sm font-semibold text-slate-600">
                        {job.company?.name ?? "Company"}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4" />

                          {job.location}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <BriefcaseBusiness className="h-4 w-4" />

                          {job.type}
                        </span>

                        <span>
                          {job.experience}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="self-start rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700 sm:self-auto">
                    {job.salary}
                  </span>
                </div>

                {job.skills?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />

                    4.8/5 rating
                  </div>

                 {hasEmail ? (!job.display ? (
  <button
    type="button"
    onClick={() =>  updateJobDisplayNew(job._id)}
    className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
  >
    Apply now
    <ArrowRight className="h-4 w-4" />
  </button>
) : (
  <button
    type="button"
    onClick={() =>  updateJobDisplayNew(job._id)}
    className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
  >
    Applied
  </button>
)): (
  <Link href="/login">
    Login to Apply
  </Link>
)}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <aside className="space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-slate-900">
              Filters
            </h3>

            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-semibold text-sky-700 hover:text-sky-800"
            >
              Reset
            </button>
          </div>

          <div className="mt-5 space-y-5">
            <fieldset>
              <legend className="mb-3 text-sm font-semibold text-slate-700">
                Experience level
              </legend>

              <div className="space-y-2 text-sm text-slate-600">
                {experienceLevels.map((level) => (
                  <label
                    key={level}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="checkbox"
                      checked={selectedExperienceLevels.includes(
                        level,
                      )}
                      onChange={() =>
                        toggleExperienceLevel(level)
                      }
                      className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                    />

                    {level}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-3 text-sm font-semibold text-slate-700">
                Job type
              </legend>

              <div className="space-y-2 text-sm text-slate-600">
                {jobTypes.map((type) => (
                  <label
                    key={type}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="checkbox"
                      checked={selectedJobTypes.includes(
                        type,
                      )}
                      onChange={() =>
                        toggleJobType(type)
                      }
                      className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                    />

                    {type}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </div>

       
          <div className="rounded-3xl bg-gradient-to-br from-sky-600 to-blue-700 p-5 text-white shadow-lg shadow-sky-200">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-sky-100">
                  Recruiter
                </p>

                <h3 className="mt-2 text-2xl font-black">
                  Hire faster
                </h3>
              </div>

              <BriefcaseBusiness className="h-8 w-8" />
            </div>

            <p className="mt-4 text-sm text-sky-50">
              Promote your company, connect with quality
              candidates, and grow your team with
              data-backed hiring.
            </p>

            <Link
              href="/recruiter"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-sky-700 transition hover:bg-sky-50"
            >
              Post a job

              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        
      </aside>
    </section>
  );
}