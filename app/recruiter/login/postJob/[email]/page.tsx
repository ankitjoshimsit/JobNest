
"use client";

import { useEffect, useState } from "react";
import { useParams,useRouter } from "next/navigation";
type JobForm = {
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
  const router=useRouter()
  const { email: emailParam } = useParams<{ email: string }>();
  let email = emailParam;
  try {
    email = decodeURIComponent(emailParam);
  } catch (error) {
    if (!(error instanceof URIError)) throw error;
  }
  const [recruiterId, setRecruiterId] = useState("");
  const [recruiterLoading, setRecruiterLoading] = useState(true);
  const [recruiterError, setRecruiterError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [job, setJob] = useState<JobForm>({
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
    if (!recruiterId || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          kind:"new",
          recruiterId,
          job: {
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

    const getRecruiter = async () => {
      try {
        const response = await fetch(
          `/api/recruiter/login?email=${encodeURIComponent(email)}`,
          { signal: controller.signal },
        );

        const data = await response.json();
     console.log("Recruiter data:", JSON.stringify(data, null, 2));
        if (!response.ok) {
          throw new Error(data.message || "Unable to load recruiter details.");
        }
        if (!data.recruiter._id || !data.company) {
          throw new Error("Recruiter company details are missing.");
        }

        setRecruiterId(data.recruiter._id);
        setJob((currentJob) => ({
          ...currentJob,
          company: data.company,
        }));
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        console.error(error);
        setRecruiterError(
          error instanceof Error
            ? error.message
            : "Unable to load recruiter details.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setRecruiterLoading(false);
        }
      }
    };

    if (email) getRecruiter();
    return () => controller.abort();
  }, [email]);

  const recruiterErrorMessage = email
    ? recruiterError
    : "Recruiter email is missing from the URL.";


  return (
    <main>
      <h1>Create Job</h1>

      {email && recruiterLoading && <p>Loading recruiter details...</p>}
      {recruiterErrorMessage && <p role="alert">{recruiterErrorMessage}</p>}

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
