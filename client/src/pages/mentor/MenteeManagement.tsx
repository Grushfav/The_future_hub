import { useEffect, useState } from "react";
import { apiGet } from "../../api";

type Msg = {
  id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  timestamp: string;
};

export default function MenteeManagement() {
  const [rows, setRows] = useState<Msg[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    apiGet<Msg[]>("/mentor/requests")
      .then(setRows)
      .catch(() => setErr("Could not load requests (mentor login required)."));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-[family-name:var(--font-heading)] font-bold text-[#003366]">
          Mentee management
        </h1>
        <p className="text-[#003366]/75 mt-1">
          Incoming messages tagged as mentor requests.
        </p>
      </div>
      {err && (
        <p className="text-sm text-red-600 bg-red-50 rounded-[12px] px-4 py-2">{err}</p>
      )}
      <ul className="space-y-3">
        {rows.map((m) => (
          <li
            key={m.id}
            className="rounded-[12px] bg-white p-4 shadow-md border border-black/5"
          >
            <p className="text-xs text-[#003366]/50">
              From user {m.sender_id} · {new Date(m.timestamp).toLocaleString()}
            </p>
            <p className="text-sm text-[#003366] mt-2">{m.content}</p>
          </li>
        ))}
      </ul>
      {!err && rows.length === 0 && (
        <p className="text-sm text-[#003366]/60">No mentor requests yet.</p>
      )}
    </div>
  );
}
