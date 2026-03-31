import { Link } from "react-router-dom";
import { Fragment, useMemo, useSyncExternalStore } from "react";
import { useAuth } from "../context/AuthContext";

const STEPS = [
  { step: 1, label: "Setup profile", to: "/student/profile?tab=academic" },
  { step: 2, label: "Upload resume", to: "/student/profile?tab=resume" },
  { step: 3, label: "Get mentor", to: "/student/profile?tab=mentorship" },
] as const;

const MENTOR_KEY = "fh_onboarding_mentor";

function readMentorFlag() {
  return localStorage.getItem(MENTOR_KEY) === "1";
}

function subscribeMentorFlag(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === MENTOR_KEY || e.key === null) cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("fh-mentor-step", cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("fh-mentor-step", cb);
  };
}

function getMentorSnapshot() {
  return readMentorFlag();
}

function useCompletion() {
  const { user, profile } = useAuth();
  const mentorDone = useSyncExternalStore(
    subscribeMentorFlag,
    getMentorSnapshot,
    () => false
  );

  return useMemo(() => {
    const isStudent = user?.role === "student";
    if (!isStudent || !profile) {
      return [false, false, false] as const;
    }
    const one =
      Boolean(profile.bio?.trim()) &&
      Boolean(profile.campus?.trim()) &&
      Boolean(profile.major_minor?.trim()) &&
      Boolean(profile.enrollment?.trim()) &&
      Boolean(profile.start_year?.trim());
    const two = Boolean(profile.resume_path?.trim());
    const three = mentorDone;
    return [one, two, three] as const;
  }, [user, profile, mentorDone]);
}

export default function StudentOnboardingSteps() {
  const flags = useCompletion();
  const completedCount = flags.filter(Boolean).length;

  return (
    <section
      className="rounded-[12px] bg-white p-6 md:p-8 shadow-md border border-black/5"
      aria-label="Student onboarding progress"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-lg">
            Your journey Starts Here
          </h2>
          <p className="text-sm text-[#002663]/70 mt-0.5">
            Complete these three steps to get the most from The Future Hub.
          </p>
        </div>
        <span className="text-xs font-semibold uppercase tracking-wide text-[#F39200] self-start sm:self-auto">
          {completedCount}/3 complete
        </span>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-0 md:gap-2">
        {STEPS.map((s, i) => (
          <Fragment key={s.step}>
            <Link
              to={s.to}
              className="group flex flex-1 min-w-0 items-center gap-4 md:flex-col md:text-center rounded-[12px] p-4 border border-black/5 bg-[#F5F5F5]/80 hover:border-[#F39200]/40 hover:bg-white transition shadow-sm"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold shadow-sm ${
                  flags[i]
                    ? "bg-[#F39200] text-white"
                    : "bg-[#002663] text-white"
                }`}
                aria-hidden
              >
                {flags[i] ? "✓" : s.step}
              </span>
              <span className="min-w-0 flex-1 md:w-full">
                <span className="block text-sm font-semibold text-[#002663] group-hover:text-[#F39200] transition-colors">
                  {s.label}
                </span>
                <span className="block text-xs text-[#002663]/55 mt-0.5">
                  {flags[i] ? "Done — open to review" : "Open to complete"}
                </span>
              </span>
            </Link>
            {i < STEPS.length - 1 && (
              <div
                className="hidden md:flex shrink-0 w-6 lg:w-10 h-1 items-center justify-center self-center"
                aria-hidden
              >
                <div className="h-0.5 w-full rounded-full bg-gradient-to-r from-[#002663]/25 via-[#F39200]/60 to-[#F39200]/25" />
              </div>
            )}
            {i < STEPS.length - 1 && (
              <div className="md:hidden flex justify-center py-2" aria-hidden>
                <div className="w-0.5 h-6 rounded-full bg-gradient-to-b from-[#002663]/25 via-[#F39200]/60 to-[#F39200]/25" />
              </div>
            )}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
