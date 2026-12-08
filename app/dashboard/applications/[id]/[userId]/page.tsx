
"use client";

import { useState } from "react";
import { useParams } from "next/navigation";

export default function HomePage() {
  const { id, userId } = useParams<{
    id: string;
    userId: string;
  }>();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleShortlist = async () => {
    if (!id || !userId) return;

    try {
      setLoading(true);
      setMessage("");

      const params = new URLSearchParams({
        id,
        userId,
      });

      const response = await fetch(
        `/api/jobs?${params.toString()}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: "Shortlisted",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to shortlist candidate"
        );
      }

      setMessage("Candidate shortlisted successfully");
      console.log("Updated application:", data);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  
  const handleReject = async () => {
    if (!id || !userId) return;

    try {
      setLoading(true);
      setMessage("");

      const params = new URLSearchParams({
        id,
        userId,
      });

      const response = await fetch(
        `/api/jobs?${params.toString()}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: "Not Shortlisted",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to reject candidate"
        );
      }

      setMessage("Candidate Not shortlisted successfully");
      console.log("Updated application:", data);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-100">
      <div className="flex gap-4">
        <button
          onClick={handleShortlist}
          disabled={loading}
          className="rounded-lg bg-blue-600 px-6 py-3 text-white disabled:opacity-50"
        >
          {loading ? "Updating..." : "Shortlist"}
        </button>

        <button 
        onClick={handleReject}
        disabled={loading}
        className="rounded-lg bg-red-600 px-6 py-3 text-white">
           {loading ? "Updating..." : "Reject"}
        </button>
      </div>

      {message && <p>{message}</p>}
    </main>
  );
}
