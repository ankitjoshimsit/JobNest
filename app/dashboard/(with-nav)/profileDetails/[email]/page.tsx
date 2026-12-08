
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Download, FileText, LoaderCircle, Trash2, UploadCloud } from "lucide-react";

interface Education {
  qualification: string;
  institution: string;
  course: string;
  specialization: string;
  startYear: string;
  endYear: string;
}

interface Employment {
  companyName: string;
  designation: string;
  employmentType: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  description: string;
}

interface Project {
  title: string;
  description: string;
  technologies: string[];
  projectUrl: string;
  startDate: string;
  endDate: string;
}

interface PersonalDetails {
  dateOfBirth: string;
  gender: string;
  city: string;
  state: string;
  country: string;
  languages: string[];
  linkedinUrl: string;
  githubUrl: string;
}

interface ProfileDetails {
  name: string;
  workStatus: "Fresher" | "Working" | "Not Working";
  currentLocation: string;
  mobileNumber: string;
  email: string;
  availabilityToJoin: string;
  resumeUrl: string;

  resumeHeadline: string;
  keySkills: string[];
  education: Education[];
  employment: Employment[];
  projects: Project[];
  personalDetails: PersonalDetails;
}


export default function ProfileDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const rawEmail = params.email;
  const email = typeof rawEmail === "string" ? decodeURIComponent(rawEmail) : "";
  const [skillInput, setSkillInput] = useState("");
  
  const [details, setDetails] = useState<ProfileDetails>({
    name: "",
    workStatus: "Fresher",
    currentLocation: "",
    mobileNumber: "",
    email: "",
    availabilityToJoin: "",
    resumeUrl: "",
    resumeHeadline: "",
keySkills: [],
education: [],
employment: [],
projects: [],
personalDetails: {
  dateOfBirth: "",
  gender: "",
  city: "",
  state: "",
  country: "India",
  languages: [],
  linkedinUrl: "",
  githubUrl: "",
},
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [resumeName, setResumeName] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeDate, setResumeDate] = useState("");
  const [resumeError, setResumeError] = useState("");
  const [isUploadingResume, setIsUploadingResume] = useState(false);

  useEffect(() => {
    if (!email) {
      router.push("/login");
      return;
    }

    const controller = new AbortController();
    async function loadProfile() {
      try {
        const response = await fetch(
          `/api/profileDetails?email=${encodeURIComponent(email)}`,
          { signal: controller.signal },
        );
        const data = await response.json();
        console.log(data)
        if (!response.ok) {
          if (response.status === 404 || response.status === 401) {
            router.push("/login");
            return;
          }
          throw new Error(data.message || "Unable to load your profile.");
        }
        setDetails(data.profileDetails);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Profile load error:", error);
        setSaveError(
          error instanceof Error ? error.message : "Unable to load your profile.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadProfile();
    return () => controller.abort();
  }, [email, router]);

  useEffect(() => {
    if (!email) return;

    const controller = new AbortController();
    async function loadResume() {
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

    void loadResume();
    return () => controller.abort();
  }, [email]);

  function openResumePicker() {
    document.getElementById("profile-resume-upload")?.click();
  }

  async function handleResumeChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    setResumeError("");

    if (!file) return;

    const allowedExtensions = [".pdf", ".doc", ".docx", ".rtf"];
    const fileExtension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowedExtensions.includes(fileExtension)) {
      setResumeError("Unsupported file type. Please upload a PDF, DOC, DOCX, or RTF file.");
      return;
    }
    if (file.size === 0 || file.size > 2 * 1024 * 1024) {
      setResumeError("Your resume must be greater than 0 bytes and 2 MB or smaller.");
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

  const updateDetails = (
    field: keyof ProfileDetails,
    value: string
  ) => {
    setDetails((prev) => ({
      ...prev,
      [field]: value,
    }));
  };
const addSkill = () => {
  const skill = skillInput.trim();

  if (!skill) return;

  setDetails((prev) => ({
    ...prev,
    keySkills: prev.keySkills.some(
      (item) => item.toLowerCase() === skill.toLowerCase()
    )
      ? prev.keySkills
      : [...prev.keySkills, skill],
  }));

  setSkillInput("");
};

const addEducation = () => {
  setDetails((prev) => ({
    ...prev,
    education: [
      ...prev.education,
      {
        qualification: "",
        institution: "",
        course: "",
        specialization: "",
        startYear: "",
        endYear: "",
      },
    ],
  }));
};

const updateEducation = (
  index: number,
  field: keyof Education,
  value: string
) => {
  setDetails((prev) => ({
    ...prev,
    education: prev.education.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    ),
  }));
};

const removeEducation = (index: number) => {
  setDetails((prev) => ({
    ...prev,
    education: prev.education.filter((_, i) => i !== index),
  }));
};

const removeSkill = (skill: string) => {
  setDetails((prev) => ({
    ...prev,
    keySkills: prev.keySkills.filter((item) => item !== skill),
  }));
};
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setSaving(true);
    setSaveError("");
    try {
      const response = await fetch(
        `/api/profileDetails?email=${encodeURIComponent(email)}`,
        {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(details),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setSaveError(data.message || "Failed to save profile.");
        return;
      }

      setDetails(data.profileDetails);
      if (data.profileDetails.email !== email) {
        router.replace(
          `/dashboard/profileDetails/${encodeURIComponent(data.profileDetails.email)}`,
        );
      }
    } catch (error) {
      console.error("Profile save error:", error);
      setSaveError(
        error instanceof Error ? error.message : "Unable to save your profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <h2>Loading your profile...</h2>;
  }

  return (
    <main>
      <h1>Profile Details</h1>

      <section className="my-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Resume</h2>
            <p className="mt-1 text-sm text-slate-500">
              Your resume is saved to your profile and available to recruiters.
            </p>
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
                {resumeDate ? (
                  <p className="mt-1 text-xs text-slate-500">Uploaded on {resumeDate}</p>
                ) : null}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <a
                href={resumeUrl}
                aria-label="Download resume"
                className="rounded-xl p-2 text-slate-500 transition hover:bg-white hover:text-blue-600"
              >
                <Download className="h-4 w-4" />
              </a>
              <button
                type="button"
                aria-label="Delete resume"
                onClick={deleteResume}
                disabled={isUploadingResume}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-white hover:text-red-600 disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
            No resume uploaded yet.
          </p>
        )}

        <input
          id="profile-resume-upload"
          type="file"
          accept=".pdf,.doc,.docx,.rtf,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/rtf"
          onChange={handleResumeChange}
          className="hidden"
        />
        <div className="mt-4 rounded-2xl border-2 border-dashed border-slate-300 p-6 text-center">
          <UploadCloud className="mx-auto h-7 w-7 text-blue-600" />
          <button
            type="button"
            onClick={openResumePicker}
            disabled={isUploadingResume}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isUploadingResume ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="h-4 w-4" />
            )}
            {isUploadingResume ? "Uploading..." : resumeName ? "Update resume" : "Upload resume"}
          </button>
          <p className="mt-3 text-xs text-slate-500">
            Supported formats: DOC, DOCX, RTF, PDF; up to 2 MB
          </p>
        </div>
        {resumeError ? (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">
            {resumeError}
          </p>
        ) : null}
      </section>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Name</label>
<input
  id="name"
  type="text"
  name="name"
  required
  minLength={2}
  pattern="^[A-Za-z][A-Za-z.]{0,18}(?: [A-Za-z][A-Za-z.]{0,18}){0,6}$"
  value={details.name ?? ""}
  onChange={(event) => {
    const name = event.target.value.replace(/\s+/g, " ");
    updateDetails("name", name);
  }}
  onBlur={(event) => {
    updateDetails("name", event.target.value.trim());
  }}
  placeholder="Aarav Sharma"
/>
        </div>

        <div>
          <label htmlFor="workStatus">Work Status</label>

          <select
            id="workStatus"
            required
            value={details.workStatus}
            onChange={(event) =>
              updateDetails("workStatus", event.target.value)
            }
          >
            <option value="Fresher">Fresher</option>
            <option value="Working">Working</option>
            <option value="Not Working">Not Working</option>
          </select>
        </div>

        <div>
          <label htmlFor="currentLocation">
            Current Location
          </label>

          <input
            id="currentLocation"
            type="text"
            required
            value={details.currentLocation}
            onChange={(event) =>
              updateDetails(
                "currentLocation",
                event.target.value
              )
            }
            placeholder="Delhi"
          />
        </div>

        <div>
          <label htmlFor="mobileNumber">
            Mobile Number
          </label>

          <input
            id="mobileNumber"
            type="tel"
            required
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            value={details.mobileNumber}
            onChange={(event) => {
              const value = event.target.value
                .replace(/\D/g, "")
                .slice(0, 10);

              updateDetails("mobileNumber", value);
            }}
            placeholder="9876543210"
          />
        </div>

        <div>
          <label htmlFor="email">Email</label>

          <input
            id="email"
            type="email"
            required
            value={details.email}
            onChange={(event) =>
              updateDetails(
                "email",
                event.target.value
              )
            }
            placeholder="example@gmail.com"
          />
        </div>

            <section>
  <h2>Education</h2>

  {details.education.map((item, index) => (
    <div key={index}>
      <input
        placeholder="Qualification"
        value={item.qualification}
        onChange={(e) =>
          updateEducation(index, "qualification", e.target.value)
        }
      />

      <input
        placeholder="College / University"
        value={item.institution}
        onChange={(e) =>
          updateEducation(index, "institution", e.target.value)
        }
      />

      <input
        placeholder="Course"
        value={item.course}
        onChange={(e) =>
          updateEducation(index, "course", e.target.value)
        }
      />

      <input
        placeholder="Specialization"
        value={item.specialization}
        onChange={(e) =>
          updateEducation(index, "specialization", e.target.value)
        }
      />

      <input
        placeholder="Start Year"
        value={item.startYear}
        onChange={(e) =>
          updateEducation(index, "startYear", e.target.value)
        }
      />

      <input
        placeholder="End Year"
        value={item.endYear}
        onChange={(e) =>
          updateEducation(index, "endYear", e.target.value)
        }
      />

      <button type="button" onClick={() => removeEducation(index)}>
        Remove Education
      </button> 
    </div>
  ))}

  <button type="button" onClick={addEducation}>
    + Add Education
  </button>
</section>

            <section>
  <h2>Key Skills</h2>

  <input
    type="text"
    value={skillInput}
    onChange={(e) => setSkillInput(e.target.value)}
    placeholder="React, Next.js, TypeScript"
  />

  <button type="button" onClick={addSkill}>
    Add Skill
  </button>

  <div>
    {details.keySkills.map((skill) => (
      <span key={skill}>
        {skill}
        <button
          type="button"
          onClick={() => removeSkill(skill)}
        >
          Remove
        </button>
      </span>
    ))}
  </div>
</section>
        <div>
          <label htmlFor="availabilityToJoin">
            Availability to Join
          </label>

          <select
            // defaultValue="Immediately"
            id="availabilityToJoin"
            required
            value={details.availabilityToJoin}
            onChange={(event) =>
              updateDetails(
                "availabilityToJoin",
                event.target.value
              )
            }
          >
            <option value="" >Select availability</option>
            <option value="Immediately" >Immediately</option>
            <option value="15 Days">15 Days</option>
            <option value="30 Days">30 Days</option>
            <option value="60 Days">60 Days</option>
            <option value="90 Days">90 Days</option>
          </select>
        </div>

        {saveError ? <p role="alert">{saveError}</p> : null}
        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </main>
  );
}
