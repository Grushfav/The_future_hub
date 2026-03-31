import { useEffect, useState } from "react";
import VideoMentorCard from "../components/VideoMentorCard";
import { apiGet } from "../api";
import type { MentorCardProps } from "../components/VideoMentorCard";

export default function MentorGallery() {
  const [industry, setIndustry] = useState("");
  const [mentors, setMentors] = useState<MentorCardProps[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const q = industry.trim() ? `?industry=${encodeURIComponent(industry)}` : "";
    apiGet<MentorCardProps[]>(`/mentors${q}`)
      .then(setMentors)
      .catch(() => setErr("Could not load mentors."));
  }, [industry]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-[family-name:var(--font-heading)] font-bold text-[#002663]">
            Mentor Gallery
          </h1>
          <p className="text-[#002663]/75 mt-1">
            Search by industry — each card shows a photo, intro video, and a mentor request
            action for signed-in students.
          </p>
        </div>
        <div className="w-full md:w-72">
          <label className="block text-xs font-medium text-[#002663] mb-1">
            Filter by industry
          </label>
          <input
            type="search"
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm bg-white shadow-sm"
            placeholder="e.g. Finance, Healthcare"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
          />
        </div>
      </div>
      {err && (
        <p className="text-sm text-red-600 bg-red-50 rounded-[12px] px-4 py-2">{err}</p>
      )}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {mentors.map((m) => (
          <VideoMentorCard key={m.id} {...m} />
        ))}
      </div>
      {!err && mentors.length === 0 && (
        <p className="text-sm text-[#002663]/60">No mentors match this filter.</p>
      )}
    </div>
  );
}
