"use client";

import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";

interface Applicant {
  _id: string;
  name: string;
  email: string;
}

interface Application {
  user: Applicant | null;
  status: string;
}

interface Job {
  _id: string;
  title: string;
  appliedBy: Application[];
}

export default function ApplicantsPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchJob = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `/api/jobs/seed?id=${encodeURIComponent(id)}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch job");
        }

        const data: { job: Job } = await response.json();

        setJob(data.job);
      } catch (error) {
        console.error(error);
        setError("Unable to load applicants");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  
const handleViewApplication = async (userId: string) => {
  try {
    const response = await fetch(
      "/api/jobs/applications/view",
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jobId: id,
          userId: userId,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to update application"
      );
    }

    router.push(`/dashboard/applications/${id}/${userId}`);

  } catch (error) {
    console.error("VIEW APPLICATION ERROR:", error);
    setError("Unable to open application");
  }
};


  if (loading) return <p className="p-6">Loading applicants...</p>;

  if (error) return <p className="p-6 text-red-500">{error}</p>;

  if (!job) return <p className="p-6">Job not found.</p>;
const visibleApplications = job.appliedBy.filter(
  (application) =>
    application.status !== "Not Shortlisted"
);

return (
  <div className="p-6">
    <h1 className="text-2xl font-semibold mb-6">
      Applicants for {job.title}
    </h1>

    {visibleApplications.length > 0 ? (
      <div className="space-y-4">
        {visibleApplications.map((application) => {
          const user = application.user;

          if (!user) return null;

          return (
            <div
              key={user._id}
              className="border rounded-lg p-4"
            >
              <h2 className="text-lg font-medium">
                {user.name}
              </h2>

              <p className="text-gray-600">
                {user.email}
              </p>

              <button
                onClick={() =>
                  handleViewApplication(user._id)
                }
                className="mt-3 bg-blue-600 text-white px-4 py-2 rounded"
              >
                View Application
              </button>
            </div>
          );
        })}
      </div>
    ) : (
      <p className="text-gray-500">
        No applicants available.
      </p>
    )}
  </div>
);

}