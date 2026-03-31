import { useEffect, useState } from "react";
import { apiGet } from "../../api";

type Cand = {
  id: number;
  email: string;
  bio: string;
  industry: string | null;
  organization: string | null;
  campus: string | null;
  major_minor: string | null;
};

export default function CandidateSearch() {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Cand[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const query = q.trim() ? `?q=${encodeURIComponent(q)}` : "";
    apiGet<Cand[]>(`/users/search${query}`)
      .then(setRows)
      .catch(() => setErr("Search requires organization login."));
  }, [q]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-[family-name:var(--font-heading)] font-bold text-[#003366]">
          Candidate search
        </h1>
        <p className="text-[#003366]/75 mt-1">
          Filter by industry, bio, email, campus, or major/minor.
        </p>
      </div>
      <input
        type="search"
        className="w-full max-w-md rounded-[12px] border border-black/10 px-3 py-2 text-sm bg-white shadow-sm"
        placeholder="Search…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {err && (
        <p className="text-sm text-red-600 bg-red-50 rounded-[12px] px-4 py-2">{err}</p>
      )}
      <ul className="grid gap-4 md:grid-cols-2">
        {rows.map((c) => (
          <li
            key={c.id}
            className="rounded-[12px] bg-white p-4 shadow-md border border-black/5"
          >
            <p className="font-semibold text-[#003366]">{c.email}</p>
            <p className="text-xs text-[#003366]/60 mt-1">
              {[c.campus, c.major_minor].filter(Boolean).join(" · ") ||
                c.industry ||
                "Profile details"}
            </p>
            <p className="text-sm text-[#003366]/85 mt-2">{c.bio}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
