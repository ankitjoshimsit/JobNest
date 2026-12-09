
"use client";

import { useEffect, useState } from "react";
import {
  useParams,
  useRouter,
  useSearchParams,
} from "next/navigation";

type JobForm = {
    postedBy:string,
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  experience: string;
  description: string;
  skills: string[];
  status: string;
};

export default function CreateJobPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();   
  const email = searchParams.get("email");

  // Keep the rest of your existing state and functions here.
  
  const [recruiterId, setRecruiterId] = useState("");
  const [recruiterLoading, setRecruiterLoading] = useState(true);
  const [recruiterError, setRecruiterError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [job, setJob] = useState<JobForm>({
    postedBy:"",
    title: "",
    company: "",
    location: "",
    type: "",
    salary: "",
    experience: "",
    description: "",
    skills: [],
    status: "active",
  });

  const [skillInput, setSkillInput] = useState("");

  const updateJob = (
    field: keyof JobForm,
    value: string | string[]
  ) => {
    setJob((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();

    if (!skill) return;

    if (job.skills.includes(skill)) {
      setSkillInput("");
      return;
    }

    setJob((prev) => ({
      ...prev,
      skills: [...prev.skills, skill],
    }));

    setSkillInput("");
  };

  const removeSkill = (skillToRemove: string) => {
    setJob((prev) => ({
      ...prev,
      skills: prev.skills.filter(
        (skill) => skill !== skillToRemove
      ),
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

if (!email) {
  alert("Recruiter email is missing");
  return;
}

if (!recruiterId || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
            kind:"edit",
          recruiterId,
          id,
          job: {
            // company:job.company.name,
            title: job.title,
            location: job.location,
            type: job.type,
            salary: job.salary,
            experience: job.experience,
            description: job.description,
            skills: job.skills,
            status: job.status,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.message || "Failed to create job");
        return;
      }

      alert("Job created successfully");

      setJob((currentJob) => ({
        postedBy:"",
        title: "",
        company: currentJob.company,
        location: "",
        type: "",
        salary: "",
        experience: "",
        description: "",
        skills: [],
        status: "active",
      }));
     router.push(`/recruiter/login/${encodeURIComponent(email)}`);
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

useEffect(() => {
  const controller = new AbortController();

  async function getRecruiterAndJob() {
    try {
      if (!email) {
        throw new Error("Recruiter email is missing from the URL.");
      }
      // Fetch recruiter and company details.
      const recruiterResponse = await fetch(
        `/api/recruiter/login?email=${encodeURIComponent(email)}`,
        { signal: controller.signal }
      );

      const recruiterData = await recruiterResponse.json();
     console.log("Recruiter data:", JSON.stringify(recruiterData, null, 2));
      if (!recruiterResponse.ok) {
        throw new Error(
          recruiterData.message || "Unable to load recruiter details."
        );
      }

      if (!recruiterData.recruiter?._id || !recruiterData.company) {
        throw new Error("Recruiter or company details are missing.");
      }

      setRecruiterId(recruiterData.recruiter._id);

      // Fetch the existing job by its ID.
      const jobResponse = await fetch(
        `/api/jobs?id=${encodeURIComponent(id)}`,
        { signal: controller.signal }
      );

      const jobData = await jobResponse.json();

      if (!jobResponse.ok) {
        throw new Error(
          jobData.message || "Unable to load job details."
        );
      }

      // Adjust this line if your API returns a different response shape.
      console.log("Job API response:", jobData);
      const existingJob = jobData.job;

      if (!existingJob) {
        throw new Error("Job not found.");
      }

      setJob({
        postedBy:existingJob.postedBy ?? "",
        title: existingJob.title ?? "",
        company:
          typeof existingJob.company === "string"
            ? existingJob.company
            : existingJob.company?.name ??
              recruiterData.company,
        location: existingJob.location ?? "",
        type: existingJob.type ?? "",
        salary: existingJob.salary ?? "",
        experience: existingJob.experience ?? "",
        description: existingJob.description ?? "",
        skills: existingJob.skills ?? [],
        status: existingJob.status ?? "active",
      });
    } catch (error) {
      if (
        error instanceof DOMException &&
        error.name === "AbortError"
      ) {
        return;
      }

      console.error("EDIT JOB LOAD ERROR:", error);

      setRecruiterError(
        error instanceof Error
          ? error.message
          : "Unable to load recruiter and job details."
      );
    } finally {
      if (!controller.signal.aborted) {
        setRecruiterLoading(false);
      }
    }
  }

  getRecruiterAndJob();

  return () => controller.abort();
}, [email, id]);

  const recruiterErrorMessage = email
    ? recruiterError
    : "Recruiter email is missing from the URL.";


  return (
    <main>
      <h1>Create Job</h1>

      {email && recruiterLoading && <p>Loading recruiter details...</p>}
      {recruiterError && (
  <p role="alert">{recruiterError}</p>
)}

      <form onSubmit={handleSubmit}>
        {/* Job Title */}
        {/* console.log(job) */}
        <div>
          <label htmlFor="title">
            Job Title
          </label>

          <input
            id="title"
            type="text"
            required
            value={job.title}
            onChange={(event) =>
              updateJob("title", event.target.value)
            }
            placeholder="Senior Frontend Engineer"
          />
        </div>

        {/* Company */}
        <div>
          <label htmlFor="company">
            Company
          </label>

          <input
            id="company"
            type="text"
            required
            readOnly
            value={job.company}
            placeholder="Loading company..."
          />
        </div>

        {/* Location */}
        <div>
          <label htmlFor="location">
            Location
          </label>

          <input
            id="location"
            type="text"
            required
            value={job.location}
            onChange={(event) =>
              updateJob(
                "location",
                event.target.value
              )
            }
            placeholder="Bengaluru"
          />
        </div>

        {/* Job Type */}
        <div>
          <label htmlFor="type">
            Job Type
          </label>

          <select
            id="type"
            required
            value={job.type}
            onChange={(event) =>
              updateJob("type", event.target.value)
            }
          >
            <option value="">
              Select job type
            </option>

            <option value="Full Time">
              Full Time
            </option>

            <option value="Contract">
              Contract
            </option>

            <option value="Internship">
              Internship
            </option>

            <option value="Part Time">
              Part Time
            </option>
          </select>
        </div>

        {/* Salary */}
        <div>
          <label htmlFor="salary">
            Salary
          </label>

          <input
            id="salary"
            type="text"
            required
            value={job.salary}
            onChange={(event) =>
              updateJob(
                "salary",
                event.target.value
              )
            }
            placeholder="₹20L - ₹30L"
          />
        </div>

        {/* Experience */}
        <div>
          <label htmlFor="experience">
            Experience
          </label>

          <input
            id="experience"
            type="text"
            required
            value={job.experience}
            onChange={(event) =>
              updateJob(
                "experience",
                event.target.value
              )
            }
            placeholder="4-8 yrs"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description">
            Description
          </label>

          <textarea
            id="description"
            required
            value={job.description}
            onChange={(event) =>
              updateJob(
                "description",
                event.target.value
              )
            }
            placeholder="Describe the job..."
            rows={6}
          />
        </div>

        {/* Skills */}
        <div>
          <label htmlFor="skill">
            Skills
          </label>

          <div>
            <input
              id="skill"
              type="text"
              value={skillInput}
              onChange={(event) =>
                setSkillInput(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addSkill();
                }
              }}
              placeholder="React"
            />

            <button
              type="button"
              onClick={addSkill}
            >
              Add Skill
            </button>
          </div>

          <div>
            {job.skills.map((skill) => (
              <span key={skill}>
                {skill}

                <button
                  type="button"
                  onClick={() =>
                    removeSkill(skill)
                  }
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Status */}
        <div>
          <label htmlFor="status">
            Status
          </label>

          <select
            id="status"
            value={job.status}
            onChange={(event) =>
              updateJob(
                "status",
                event.target.value
              )
            }
          >
            <option value="active">
              Active
            </option>

            <option value="paused">
              Paused
            </option>

            <option value="closed">
              Closed
            </option>
          </select>
        </div>

        <button type="submit" disabled={!recruiterId || recruiterLoading || isSubmitting}>
          {isSubmitting ? "Creating Job..." : "Create Job"}
        </button>
      </form>
    </main>
  );
}
