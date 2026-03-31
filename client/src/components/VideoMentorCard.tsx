import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiPost } from "../api";

export type MentorCardProps = {
  id: number;
  email: string;
  bio: string | null;
  organization: string | null;
  video_url: string | null;
  industry: string | null;
  photo_url: string | null;
};

function avatarFallback(label: string) {
  const name = encodeURIComponent(label.slice(0, 2) || "FH");
  return `https://ui-avatars.com/api/?name=${name}&background=002663&color=F39200&size=128`;
}

export default function VideoMentorCard({
  id,
  email,
  bio,
  organization,
  video_url,
  industry,
  photo_url,
}: MentorCardProps) {
  const { user } = useAuth();
  const videoSrc = video_url?.trim() || "";
  const photoSrc = photo_url?.trim() || avatarFallback(organization || email);

  const [requestOpen, setRequestOpen] = useState(false);
  const [note, setNote] = useState("");
  const [requestStatus, setRequestStatus] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const isSelf = user?.id === id;
  const canRequest =
    user?.role === "student" && !isSelf;

  async function sendRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!canRequest) return;
    setSending(true);
    setRequestStatus(null);
    try {
      const content = `[mentor-request] ${note.trim() || "I'd like mentorship support."}`;
      await apiPost("/messages", { receiver_id: id, content });
      localStorage.setItem("fh_onboarding_mentor", "1");
      window.dispatchEvent(new Event("fh-mentor-step"));
      if (user?.id) {
        const key = `fh_student_${user.id}_mentors`;
        const prev = (() => {
          try {
            return JSON.parse(localStorage.getItem(key) || "[]") as any[];
          } catch {
            return [];
          }
        })();
        const next = [
          ...prev.filter((x) => x.id !== id),
          {
            id,
            email,
            organization,
            industry,
            photo_url,
            bio,
          },
        ];
        localStorage.setItem(key, JSON.stringify(next));
      }
      setRequestStatus("Request sent. Check with your mentor in chat.");
      setNote("");
      setRequestOpen(false);
    } catch {
      setRequestStatus("Could not send. Sign in as a student and try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <article
      className="rounded-[12px] bg-white shadow-md border border-black/5 overflow-hidden flex flex-col h-full"
      style={{ borderRadius: "12px" }}
    >
      <div className="p-4 flex gap-4 border-b border-black/5 bg-[#F5F5F5]/80">
        <div className="shrink-0">
          <img
            src={photoSrc}
            alt=""
            className="h-[72px] w-[72px] rounded-full object-cover border-2 border-white shadow-md ring-2 ring-[#002663]/15"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] truncate">
                {organization || "Mentor"}
              </h3>
              <p className="text-xs text-[#002663]/60 truncate">{email}</p>
            </div>
            {industry && (
              <span className="shrink-0 text-xs font-semibold rounded-[12px] bg-[#F39200]/30 text-[#002663] px-2 py-1">
                {industry}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="aspect-video bg-[#002663]/5">
        {videoSrc ? (
          <video
            className="w-full h-full object-cover"
            controls
            playsInline
            preload="metadata"
          >
            <source src={videoSrc} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-sm text-[#002663]/70">
            No intro video uploaded yet.
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-3 flex-1">
        <p className="text-sm text-[#002663]/85 leading-relaxed flex-1">{bio}</p>
        <p className="text-xs text-[#00A896] font-medium">1-minute intro · Caribbean Horizon</p>

        <div className="pt-1 border-t border-black/5">
          {isSelf && (
            <p className="text-xs text-[#002663]/60">This is your public mentor card.</p>
          )}
          {!user && (
            <Link
              to="/login"
              state={{ from: "/mentors" }}
              className="inline-flex w-full justify-center rounded-[12px] bg-[#002663] text-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:opacity-95"
            >
              Sign in to request this mentor
            </Link>
          )}
          {user && user.role !== "student" && !isSelf && (
            <p className="text-xs text-[#002663]/60 text-center py-2">
              Mentor requests are available to students.
            </p>
          )}
          {canRequest && (
            <div className="space-y-2">
              {!requestOpen ? (
                <button
                  type="button"
                  onClick={() => {
                    setRequestOpen(true);
                    setRequestStatus(null);
                  }}
                  className="w-full rounded-[12px] bg-[#F39200] text-[#002663] px-4 py-2.5 text-sm font-semibold shadow-sm hover:brightness-105"
                >
                  Request mentor
                </button>
              ) : (
                <form onSubmit={sendRequest} className="space-y-2">
                  <label className="block text-xs font-medium text-[#002663]">
                    Message (optional)
                  </label>
                  <textarea
                    className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm min-h-[72px] bg-white"
                    placeholder="Your goals, programme, or what you hope to learn…"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={sending}
                      className="flex-1 rounded-[12px] bg-[#F39200] text-[#002663] px-3 py-2 text-sm font-semibold shadow-sm disabled:opacity-60"
                    >
                      {sending ? "Sending…" : "Send request"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRequestOpen(false);
                        setRequestStatus(null);
                      }}
                      className="rounded-[12px] border border-black/15 px-3 py-2 text-sm text-[#002663]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
              {requestStatus && (
                <p className="text-xs text-[#2E8B57] text-center">{requestStatus}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
