import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../../api";

type Listing = {
  id: number;
  type: string;
  title: string;
  description: string;
  date_posted: string;
};

export default function PostingsDashboard() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("internship");
  const [description, setDescription] = useState("");
  const [err, setErr] = useState<string | null>(null);

  function load() {
    apiGet<
      (Listing & { org_name?: string })[]
    >("/listings")
      .then((data) => setListings(data))
      .catch(() => setErr("Could not load listings."));
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      await apiPost("/listings", { type, title, description });
      setTitle("");
      setDescription("");
      load();
    } catch {
      setErr("Posting requires organization login.");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-[family-name:var(--font-heading)] font-bold text-[#003366]">
          Job / internship / workshop postings
        </h1>
        <p className="text-[#003366]/75 mt-1">
          Create listings stored in SQLite and shown on Opportunities.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="rounded-[12px] bg-white p-6 shadow-md border border-black/5 space-y-4 max-w-xl"
      >
        <div>
          <label className="block text-xs font-medium text-[#003366] mb-1">Type</label>
          <select
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="job">Job</option>
            <option value="internship">Internship</option>
            <option value="workshop">Workshop</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#003366] mb-1">Title</label>
          <input
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#003366] mb-1">
            Description
          </label>
          <textarea
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm min-h-[80px]"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="rounded-[12px] bg-[#FFC107] text-[#003366] px-5 py-2.5 font-semibold shadow-sm"
        >
          Publish listing
        </button>
        {err && <p className="text-sm text-red-600">{err}</p>}
      </form>

      <div>
        <h2 className="font-[family-name:var(--font-heading)] font-bold text-[#003366] mb-3">
          Your recent postings
        </h2>
        <ul className="space-y-3">
          {listings.map((l) => (
            <li
              key={l.id}
              className="rounded-[12px] bg-white p-4 shadow-md border border-black/5"
            >
              <span className="text-xs font-bold uppercase text-[#003366]/60">{l.type}</span>
              <p className="font-semibold text-[#003366]">{l.title}</p>
              <p className="text-sm text-[#003366]/80 mt-1">{l.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
