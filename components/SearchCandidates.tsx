
"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

interface Candidate {
  _id: string;
  name: string;
  email: string;
  location: string;
  skills: string[];
}

interface Props {
  candidates: Candidate[];
}

export default function SearchCandidate({ candidates }: Props) {
  const [query, setQuery] = useState("");

  const filteredCandidates = useMemo(() => {
    const search = query.trim().toLowerCase();

    if (!search) return candidates;

    return candidates.filter((candidate) =>
      candidate.name.toLowerCase().includes(search) ||
      candidate.email.toLowerCase().includes(search) ||
      candidate.location.toLowerCase().includes(search) ||
      candidate.skills.some((skill) =>
        skill.toLowerCase().includes(search)
      )
    );
  }, [candidates, query]);

  return (
    <div className="w-full space-y-4">
      <div className="relative">
        <Search
          size={20}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search candidates by name, email, location or skills..."
          className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 outline-none focus:border-blue-500"
        />
      </div>

      <p className="text-sm text-gray-500">
        {filteredCandidates.length} candidates found
      </p>

      {filteredCandidates.length === 0 ? (
        <p className="text-gray-500">No candidates found.</p>
      ) : (
        filteredCandidates.map((candidate) => (
          <div
            key={candidate._id}
            className="rounded-lg border p-4"
          >
            <h3 className="font-semibold">{candidate.name}</h3>
            <p>{candidate.email}</p>
            <p>{candidate.location}</p>
            <p className="text-sm text-gray-500">
              Skills: {candidate.skills.join(", ")}
            </p>
          </div>
        ))
      )}
    </div>
  );
}
