"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";

interface User {
  _id: string;
  name: string;
  email: string;
  currentLocation: string;
  workStatus: string;
}

export default function MatchedUserProfiles() {
  const params = useParams<{ email: string }>();
  const searchParams = useSearchParams();

  const recruiterEmail = params.email;
  const searchValue = searchParams.get("search") ?? "";
  console.log(searchValue)
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!searchValue.trim()) {
      setUsers([]);
      return;
    }

    const controller = new AbortController();

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");
        setUsers([]);
 console.log(searchValue)
       const response = await fetch(
  `/api/matchedUsers?search=${encodeURIComponent(searchValue.trim())}`,
  {
    signal: controller.signal,
  }
);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch users");
        }

        if (!controller.signal.aborted) {
          setUsers(data.users);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong"
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      controller.abort();
    };
  }, [searchValue]);

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="mb-4 text-2xl font-bold">
        Matched User Profiles
      </h1>

      <p className="mb-6 text-gray-600">
        Search results for: {searchValue}
      </p>

      {loading && <p>Loading users...</p>}

      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && users.length === 0 && (
        <p>No matching users found.</p>
      )}

      <div className="space-y-4">
        {users.map((user) => (
          <Link
            key={user._id}
            href={`/recruiter/login/${encodeURIComponent(
              recruiterEmail
            )}/matchedUserProfiles/${user._id}`}
            className="block rounded-lg border p-4 transition hover:bg-gray-50"
          >
            <h2 className="text-lg font-semibold">
              {user.name}
            </h2>

            <p className="text-gray-600">
              {user.email}
            </p>

            <p className="text-sm text-gray-500">
              {user.currentLocation} • {user.workStatus}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}