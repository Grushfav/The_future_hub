import { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";
import { apiPost } from "../api";

export default function ChatWidget() {
  const { user } = useAuth();
  const { connected, messages, mode, setMode, peerId, setPeerId, send } =
    useChat();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [sendingFeedback, setSendingFeedback] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState<string | null>(null);

  const inputPlaceholder = useMemo(() => {
    if (mode === "help") return "Ask the help bot…";
    return "Message…";
  }, [mode]);

  if (!user) return null;

  async function submitFeedback(e: React.FormEvent) {
    e.preventDefault();
    if (sendingFeedback) return;
    setSendingFeedback(true);
    setFeedbackStatus(null);
    try {
      await apiPost<{ id: number }>("/feedback", {
        rating,
        message: feedbackMsg.trim() || null,
      });
      setFeedbackMsg("");
      setFeedbackStatus("Thanks! Your feedback was submitted.");
    } catch {
      setFeedbackStatus("Could not submit feedback. Please try again.");
    } finally {
      setSendingFeedback(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <div
          className="w-[min(100vw-2rem,380px)] rounded-[12px] border border-white/40 shadow-xl overflow-hidden flex flex-col max-h-[min(70vh,520px)] backdrop-blur-xl"
          style={{
            background: "rgba(248, 249, 250, 0.75)",
            boxShadow:
              "0 8px 32px rgba(0, 51, 102, 0.15), inset 0 1px 0 rgba(255,255,255,0.6)",
          }}
        >
          <div
            className="px-4 py-3 flex items-center justify-between text-white"
            style={{
              background: "linear-gradient(90deg, #002663, #F39200)",
            }}
          >
            <div>
              <p className="font-[family-name:var(--font-heading)] font-bold text-sm">
                Chat Support
              </p>
              <p className="text-xs text-white/85">
                {connected ? "Connected" : "Connecting…"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close chat"
              className="rounded-lg px-2 py-1 text-white/90 hover:bg-white/10"
              onClick={() => setOpen(false)}
            >
              ✕
            </button>
          </div>

          <div className="px-3 py-2 flex gap-2 border-b border-black/5 bg-white/50">
            <button
              type="button"
              className={`flex-1 rounded-[12px] py-1.5 text-xs font-semibold ${
                mode === "help"
                  ? "bg-[#F39200] text-[#002663]"
                  : "bg-white text-[#002663] border border-black/10"
              }`}
              onClick={() => setMode("help")}
            >
              Platform Help
            </button>
            <button
              type="button"
              className={`flex-1 rounded-[12px] py-1.5 text-xs font-semibold ${
                mode === "dm"
                  ? "bg-[#002663] text-white"
                  : "bg-white text-[#002663] border border-black/10"
              }`}
              onClick={() => setMode("dm")}
            >
              Direct message
            </button>
            <button
              type="button"
              className={`flex-1 rounded-[12px] py-1.5 text-xs font-semibold ${
                mode === "feedback"
                  ? "bg-[#002663] text-white"
                  : "bg-white text-[#002663] border border-black/10"
              }`}
              onClick={() => setMode("feedback")}
            >
              Feedback
            </button>
          </div>

          {mode === "dm" && (
            <div className="px-3 py-2 bg-[#F5F5F5] border-b border-black/5">
              <label className="block text-xs font-medium text-[#002663] mb-1">
                Peer user ID
              </label>
              <input
                type="number"
                className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm bg-white"
                placeholder="e.g. mentor user id from gallery"
                value={peerId ?? ""}
                onChange={(e) =>
                  setPeerId(e.target.value ? Number(e.target.value) : null)
                }
              />
            </div>
          )}

          {mode !== "feedback" ? (
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2 bg-white/40">
              {mode === "help" && (
                <p className="text-xs text-[#002663]/70">
                  Ask about login, mentors, applications, or messaging.
                </p>
              )}
              {messages.map((m) => {
                const mine = m.sender_id === user.id && !m.system;
                const bot = m.sender_id === 0 || m.system;
                return (
                  <div
                    key={String(m.id)}
                    className={`max-w-[90%] rounded-[12px] px-3 py-2 text-sm shadow-sm ${
                      bot
                        ? "bg-[#F39200]/15 text-[#002663] border border-[#F39200]/30"
                        : mine
                          ? "ml-auto bg-[#002663] text-white"
                          : "bg-white border border-black/10 text-[#002663]"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{m.content}</p>
                    <p className="text-[10px] opacity-70 mt-1">
                      {new Date(m.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-3 py-4 bg-white/40">
              <p className="text-sm font-semibold text-[#002663]">
                Leave feedback on the platform
              </p>
              <p className="text-xs text-[#002663]/70 mt-1">
                Rate your experience and share suggestions.
              </p>

              <form onSubmit={submitFeedback} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#002663] mb-1">
                    Rating
                  </label>
                  <div className="flex gap-2">
                    {([1, 2, 3, 4, 5] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRating(r)}
                        className={`flex-1 rounded-[12px] px-2 py-2 text-sm font-semibold border transition ${
                          rating === r
                            ? "bg-[#F39200] text-[#002663] border-[#F39200]"
                            : "bg-white text-[#002663] border-black/10 hover:border-[#F39200]/50"
                        }`}
                        aria-label={`Set rating to ${r}`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#002663] mb-1">
                    Message (optional)
                  </label>
                  <textarea
                    className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm bg-white min-h-[96px]"
                    value={feedbackMsg}
                    onChange={(e) => setFeedbackMsg(e.target.value)}
                    placeholder="What should we improve?"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sendingFeedback}
                  className="w-full rounded-[12px] bg-[#F39200] text-[#002663] px-4 py-2.5 text-sm font-semibold shadow-sm hover:brightness-105 transition disabled:opacity-60"
                >
                  {sendingFeedback ? "Submitting…" : "Submit feedback"}
                </button>

                {feedbackStatus && (
                  <p className="text-xs text-[#002663]/75 text-center">
                    {feedbackStatus}
                  </p>
                )}
              </form>
            </div>
          )}

          {mode !== "feedback" && (
            <form
              className="p-3 border-t border-black/5 bg-white/60 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
                setInput("");
              }}
            >
              <input
                className="flex-1 rounded-[12px] border border-black/10 px-3 py-2 text-sm"
                placeholder={inputPlaceholder}
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button
                type="submit"
                className="rounded-[12px] bg-[#F39200] text-[#002663] px-4 py-2 text-sm font-semibold shadow-sm hover:brightness-105 transition"
              >
                Send
              </button>
            </form>
          )}
        </div>
      )}

      <button
        type="button"
        className="rounded-full shadow-lg px-5 py-3 text-white font-semibold text-sm flex items-center gap-2"
        style={{
          background: "linear-gradient(135deg, #002663, #F39200)",
        }}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="inline-block h-2 w-2 rounded-full bg-[#F39200]" />
        {open ? "Close" : "Chat"}
      </button>
    </div>
  );
}
