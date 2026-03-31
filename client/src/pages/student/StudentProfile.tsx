import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { apiPatch } from "../../api";
import { displayNameFromEmail } from "../../utils/displayName";

const NAVY = "#002663";
const ORANGE = "#F39200";

type Enrollment = "full_time" | "part_time" | "online";

type LocalPost = {
  id: string;
  type: "project" | "research" | "extracurricular" | "event";
  title: string;
  summary: string;
  link?: string;
  attachmentName?: string;
  createdAt: string;
};

type MentorConnection = {
  id: number;
  email: string;
  organization: string | null;
  industry: string | null;
  photo_url: string | null;
  bio: string | null;
  // Student may add private notes in prototype.
  note?: string;
};

const CAMPUS_OPTIONS = [
  { value: "Mona", label: "Mona" },
  { value: "Cave Hill", label: "Cave Hill" },
  { value: "St. Augustine", label: "St. Augustine" },
  { value: "Open Campus", label: "Open Campus" },
] as const;

const CERTS = [
  "Google Career Certificates",
  "CompTIA Security+",
  "PMP (Project Management Professional)",
  "AWS Certified Cloud Practitioner",
  "Microsoft Azure Fundamentals",
  "LinkedIn Skill Badges",
] as const;

function avatarFallback(nameOrEmail: string) {
  const seed = encodeURIComponent(nameOrEmail.trim().slice(0, 32) || "FH");
  return `https://ui-avatars.com/api/?name=${seed}&background=${encodeURIComponent(
    NAVY.replace("#", "")
  )}&color=${encodeURIComponent(ORANGE.replace("#", ""))}&size=160`;
}

function lsGetJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function lsSetJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

function computeExpectedGradYear(startYear: string, enrollment: Enrollment | "") {
  const y = Number(startYear);
  if (!Number.isFinite(y)) return "";
  if (enrollment === "part_time") return String(y + 5);
  return String(y + 4);
}

export default function StudentProfile() {
  const { profile, refreshProfile, user } = useAuth();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<
    "academic" | "resume" | "posts" | "mentorship"
  >("academic");
  const [editMode, setEditMode] = useState(false);

  const localKey = user ? `fh_student_${user.id}` : null;

  const [bio, setBio] = useState("");
  const [campus, setCampus] = useState("");
  const [majorMinor, setMajorMinor] = useState("");
  const [enrollment, setEnrollment] = useState<"" | Enrollment>("");
  const [startYear, setStartYear] = useState("");

  // Prototype-only state.
  const [certifications, setCertifications] = useState<string[]>([]);
  const [gpa, setGpa] = useState<string>("");
  const [portfolioLinks, setPortfolioLinks] = useState({
    github: "",
    linkedin: "",
    behance: "",
    website: "",
  });
  const [posts, setPosts] = useState<LocalPost[]>([]);
  const [mentorConnections, setMentorConnections] = useState<MentorConnection[]>(
    []
  );

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const tab = searchParams.get("tab") || "";
    if (tab === "academic" || tab === "resume" || tab === "posts" || tab === "mentorship") {
      setActiveTab(tab);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!profile) return;
    setBio(profile.bio || "");
    const rawCampus = profile.campus || "";
    const normalized =
      rawCampus.includes("Mona")
        ? "Mona"
        : rawCampus.includes("Cave Hill")
          ? "Cave Hill"
          : rawCampus.includes("St. Augustine")
            ? "St. Augustine"
            : rawCampus.toLowerCase().includes("open")
              ? "Open Campus"
              : rawCampus;
    setCampus(normalized);
    setMajorMinor(profile.major_minor || "");
    const en = profile.enrollment;
    setEnrollment(
      en === "full_time" || en === "part_time" || en === "online" ? en : ""
    );
    setStartYear(profile.start_year || "");
  }, [profile]);

  useEffect(() => {
    if (!localKey) return;
    setCertifications(lsGetJson<string[]>(
      `${localKey}_certs`,
      []
    ));
    setGpa(lsGetJson<string>(`${localKey}_gpa`, ""));
    setPortfolioLinks(lsGetJson(`${localKey}_portfolio`, {
      github: "",
      linkedin: "",
      behance: "",
      website: "",
    }));
    setPosts(lsGetJson<LocalPost[]>(`${localKey}_posts`, []));
    setMentorConnections(lsGetJson<MentorConnection[]>(
      `${localKey}_mentors`,
      []
    ));
  }, [localKey]);

  const name = user ? displayNameFromEmail(user.email) : "";
  const avatarSrc = profile?.photo_url?.trim() || avatarFallback(user?.email || "");

  const yearOptions = useMemo(() => {
    const y = new Date().getFullYear();
    const list: number[] = [];
    for (let i = y; i >= y - 12; i--) list.push(i);
    return list;
  }, []);

  const expectedGradYear = computeExpectedGradYear(startYear, enrollment);

  useEffect(() => {
    if (!localKey) return;
    lsSetJson(`${localKey}_certs`, certifications);
  }, [certifications, localKey]);

  useEffect(() => {
    if (!localKey) return;
    lsSetJson(`${localKey}_gpa`, gpa);
  }, [gpa, localKey]);

  useEffect(() => {
    if (!localKey) return;
    lsSetJson(`${localKey}_portfolio`, portfolioLinks);
  }, [portfolioLinks, localKey]);

  useEffect(() => {
    if (!localKey) return;
    lsSetJson(`${localKey}_posts`, posts);
  }, [posts, localKey]);

  useEffect(() => {
    if (!localKey) return;
    lsSetJson(`${localKey}_mentors`, mentorConnections);
  }, [mentorConnections, localKey]);

  const skills = useMemo(() => {
    const base = ["Problem Solving", "Communication", "Adaptability"];
    const resume = (profile?.resume_path || "").toLowerCase();
    const fromResume = [
      resume.includes("python") ? "Python" : null,
      resume.includes("data") ? "Data Analysis" : null,
      resume.includes("excel") ? "Excel" : null,
      resume.includes("cyber") ? "Cybersecurity" : null,
      resume.includes("cloud") ? "Cloud Computing" : null,
      resume.includes("project") ? "Project Management" : null,
      resume.includes("interview") ? "Interview Prep" : null,
      resume.includes("presentation") ? "Public Speaking" : null,
    ].filter(Boolean) as string[];

    const fromCerts = [
      certifications.includes("Google Career Certificates") ? "UX & Support Fundamentals" : null,
      certifications.includes("CompTIA Security+") ? "Cybersecurity Fundamentals" : null,
      certifications.includes("AWS Certified Cloud Practitioner") ? "Cloud Foundations" : null,
      certifications.includes("Microsoft Azure Fundamentals") ? "Azure Basics" : null,
      certifications.includes("PMP (Project Management Professional)") ? "Planning & Execution" : null,
      certifications.includes("LinkedIn Skill Badges") ? "Professional Communication" : null,
    ].filter(Boolean) as string[];

    const all = [...base, ...fromResume, ...fromCerts];
    return Array.from(new Set(all)).slice(0, 10);
  }, [certifications, profile?.resume_path]);

  function onCampusLabel(campusValue: string) {
    return (
      CAMPUS_OPTIONS.find((c) => c.value === campusValue)?.label ||
      campusValue ||
      "Not set"
    );
  }

  async function saveAcademic(e: React.FormEvent) {
    e.preventDefault();
    await apiPatch("/profile", {
      bio,
      campus,
      major_minor: majorMinor,
      enrollment: (enrollment || null) as any,
      start_year: startYear.trim() || null,
    });
    await refreshProfile();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    setEditMode(false);
  }

  const resumePath = profile?.resume_path?.trim() || "";
  const resumeIsUrl =
    resumePath.startsWith("http://") ||
    resumePath.startsWith("https://") ||
    resumePath.startsWith("/uploads/");
  const resumeIsPdf = resumePath.toLowerCase().includes(".pdf");
  const resumeViewerSrc = resumeIsUrl ? resumePath : "";

  return (
    <div className="space-y-6">
      {!user ? (
        <Navigate to="/login" replace state={{ from: "/student/profile" }} />
      ) : user.role !== "student" ? (
        <Navigate to="/" replace />
      ) : null}

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="space-y-6">
          {/* Top banner / hero */}
          <section
            className="rounded-[12px] p-6 md:p-8 text-white shadow-xl overflow-hidden relative border border-white/10"
            style={{
              background: `linear-gradient(120deg, ${NAVY} 0%, ${ORANGE} 55%, ${NAVY} 100%)`,
            }}
          >
            <div className="flex flex-col md:flex-row gap-6 md:items-center">
              <div className="flex justify-center md:justify-start w-full md:w-auto">
                <img
                  src={avatarSrc}
                  alt={`${name} profile`}
                  className="h-[92px] w-[92px] rounded-full object-cover border-4 border-white/30 shadow-md"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="min-w-0">
                    <p className="text-[#FFD08A] font-semibold tracking-wide text-sm uppercase">
                      UWI Student Profile
                    </p>
                    <h1 className="text-2xl md:text-3xl font-[family-name:var(--font-heading)] font-bold leading-tight">
                      {name}
                    </h1>
                    <p className="text-white/90 mt-2 max-w-2xl">
                      {bio?.trim() ? bio.trim() : "Add a short bio to help mentors and employers understand your goals."}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    className="rounded-[12px] bg-white/15 border border-white/20 px-5 py-2.5 text-sm font-semibold hover:bg-white/25"
                    onClick={() => setActiveTab("resume")}
                  >
                    View Resume
                  </button>
                  <button
                    type="button"
                    className="rounded-[12px] bg-white px-5 py-2.5 text-sm font-semibold text-[#003366] hover:brightness-105 shadow-sm"
                    onClick={() => setEditMode(true)}
                  >
                    Edit Profile
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Tabs + content */}
          <section className="rounded-[12px] bg-white p-0 shadow-md border border-black/5 overflow-hidden">
            <div className="flex flex-wrap gap-1 p-4 border-b border-black/5">
              {[
                { key: "academic", label: "Academic Info" },
                { key: "resume", label: "Resume & Credentials" },
                { key: "posts", label: "Posts & Activities" },
                { key: "mentorship", label: "Mentorship" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key as any)}
                  className={[
                    "rounded-[12px] px-4 py-2 text-sm font-semibold border transition",
                    activeTab === t.key
                      ? "bg-[#F39200]/15 border-[#F39200]/50 text-[#002663]"
                      : "bg-[#F8F9FA] border-black/10 text-[#002663] hover:border-[#F39200]/40",
                  ].join(" ")}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-5 md:p-6 space-y-5">
              {/* Academic Info */}
              {activeTab === "academic" && (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <h2
                        className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-xl"
                      >
                        Academic Info
                      </h2>
                      <p className="text-sm text-[#002663]/70 mt-1">
                        Campus, major/minor, study load, and start year show up in your profile.
                      </p>
                    </div>
                    {!editMode && (
                      <button
                        type="button"
                        className="rounded-[12px] bg-[#002663] text-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:brightness-105"
                        onClick={() => setEditMode(true)}
                      >
                        Edit
                      </button>
                    )}
                  </div>

                  {!editMode ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-[12px] bg-[#F8F9FA] border border-black/5 p-4">
                        <p className="text-xs uppercase tracking-wide text-[#002663]/60 font-semibold">
                          Campus
                        </p>
                        <p className="mt-1 font-semibold text-[#002663]">
                          {onCampusLabel(campus)}
                        </p>
                      </div>
                      <div className="rounded-[12px] bg-[#F8F9FA] border border-black/5 p-4">
                        <p className="text-xs uppercase tracking-wide text-[#002663]/60 font-semibold">
                          Major / Minor
                        </p>
                        <p className="mt-1 font-semibold text-[#002663]">
                          {majorMinor || "Not set"}
                        </p>
                      </div>
                      <div className="rounded-[12px] bg-[#F8F9FA] border border-black/5 p-4">
                        <p className="text-xs uppercase tracking-wide text-[#002663]/60 font-semibold">
                          Study Enrollment
                        </p>
                        <p className="mt-1 font-semibold text-[#002663]">
                          {enrollment || "Not set"}
                        </p>
                      </div>
                      <div className="rounded-[12px] bg-[#F8F9FA] border border-black/5 p-4">
                        <p className="text-xs uppercase tracking-wide text-[#002663]/60 font-semibold">
                          Start & Graduation
                        </p>
                        <p className="mt-1 font-semibold text-[#002663]">
                          {startYear ? `Start: ${startYear}` : "Start year not set"}
                          {startYear && expectedGradYear ? (
                            <span className="block text-sm text-[#002663]/70 font-normal">
                              Expected Grad: {expectedGradYear}
                            </span>
                          ) : null}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={saveAcademic} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-[#002663] mb-1">
                            Campus
                          </label>
                          <select
                            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm bg-white"
                            value={campus}
                            onChange={(e) => setCampus(e.target.value)}
                          >
                            <option value="">Select campus</option>
                            {CAMPUS_OPTIONS.map((c) => (
                              <option key={c.value} value={c.value}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#002663] mb-1">
                            Major / Minor
                          </label>
                          <input
                            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
                            value={majorMinor}
                            onChange={(e) => setMajorMinor(e.target.value)}
                            placeholder="e.g. Computer Science / Mathematics minor"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#002663] mb-1">
                            Study Enrollment Type
                          </label>
                          <select
                            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm bg-white"
                            value={enrollment}
                            onChange={(e) =>
                              setEnrollment(e.target.value as any)
                            }
                          >
                            <option value="">Select type</option>
                            <option value="full_time">Full-time</option>
                            <option value="part_time">Part-time</option>
                            <option value="online">Online</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#002663] mb-1">
                            Programme Start Year
                          </label>
                          <select
                            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm bg-white"
                            value={startYear}
                            onChange={(e) => setStartYear(e.target.value)}
                          >
                            <option value="">Select year</option>
                            {yearOptions.map((yr) => (
                              <option key={yr} value={String(yr)}>
                                {yr}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#002663] mb-1">
                          Bio
                        </label>
                        <textarea
                          className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm min-h-[90px]"
                          value={bio}
                          onChange={(e) => setBio(e.target.value)}
                          placeholder="Short intro, career goals, interests…"
                        />
                        {startYear ? (
                          <p className="text-xs text-[#002663]/60 mt-2">
                            Expected graduation estimate:{" "}
                            <span className="font-semibold text-[#F39200]">
                              {expectedGradYear || "—"}
                            </span>
                          </p>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap gap-3 items-center">
                        <button
                          type="submit"
                          className="rounded-[12px] bg-[#002663] text-white px-5 py-2.5 text-sm font-semibold shadow-sm hover:brightness-105"
                        >
                          Save Academic Info
                        </button>
                        <button
                          type="button"
                          className="rounded-[12px] bg-[#F8F9FA] border border-black/10 px-5 py-2.5 text-sm font-semibold text-[#002663] hover:border-[#F39200]/40"
                          onClick={() => setEditMode(false)}
                        >
                          Cancel
                        </button>
                        {saved && (
                          <span className="text-sm text-[#00A896] font-semibold">
                            Saved.
                          </span>
                        )}
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Resume & Credentials */}
              {activeTab === "resume" && (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <h3 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-xl">
                        Resume & Credentials
                      </h3>
                      <p className="text-sm text-[#002663]/70 mt-1">
                        Resume viewer + certifications and skill tags derived from your resume.
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        className="rounded-[12px] bg-[#F8F9FA] border border-black/10 px-4 py-2.5 text-sm font-semibold text-[#002663] hover:border-[#F39200]/40"
                        onClick={() => setEditMode((v) => !v)}
                      >
                        {editMode ? "View mode" : "Edit"}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
                    <div className="rounded-[12px] bg-white border border-black/5 overflow-hidden">
                      <div className="p-4 border-b border-black/5">
                        <p className="text-xs uppercase tracking-wide text-[#002663]/60 font-semibold">
                          Resume Viewer
                        </p>
                        <p className="text-sm text-[#002663]/75 mt-1">
                          {resumeIsUrl
                            ? "Embedded preview for PDF URLs."
                            : "In this prototype, resume preview works when `resume_path` is a direct PDF URL."}
                        </p>
                      </div>
                      <div className="p-4">
                        {resumeIsPdf && resumeViewerSrc ? (
                          <iframe
                            src={resumeViewerSrc}
                            title="Resume PDF preview"
                            className="w-full"
                            style={{ height: 420, border: "0" }}
                          />
                        ) : resumeIsUrl ? (
                          <div className="rounded-[12px] bg-[#F8F9FA] border border-black/5 p-4 text-sm text-[#002663]/70">
                            Resume URL set, but it doesn&apos;t look like a PDF. Paste a direct `*.pdf` URL to enable preview.
                          </div>
                        ) : resumePath ? (
                          <div className="rounded-[12px] bg-[#F8F9FA] border border-black/5 p-4 text-sm text-[#002663]/70">
                            Resume saved, but it isn&apos;t a direct PDF URL we can preview here.
                            <div className="mt-3 text-xs font-semibold text-[#F39200]">
                              Tip: upload a PDF or paste a direct `*.pdf` URL in Edit mode.
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-[12px] bg-[#F8F9FA] border border-black/5 p-4 text-sm text-[#002663]/70">
                            No resume on file yet. Use the “Upload resume” flow, or paste a PDF URL in Edit mode.
                            <div className="mt-3">
                              <button
                                type="button"
                                className="inline-flex items-center rounded-[12px] bg-[#002663] text-white px-4 py-2 text-xs font-semibold hover:brightness-105"
                                onClick={() => setEditMode(true)}
                              >
                                Upload / update resume →
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="rounded-[12px] bg-[#F8F9FA] border border-black/5 p-4">
                        <p className="text-xs uppercase tracking-wide text-[#002663]/60 font-semibold">
                          Skills
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {skills.map((s) => (
                            <span
                              key={s}
                              className="inline-flex items-center rounded-[12px] bg-white border border-black/5 px-3 py-1 text-xs font-semibold text-[#002663]"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-[12px] bg-white border border-black/5 p-4">
                        <p className="text-xs uppercase tracking-wide text-[#002663]/60 font-semibold">
                          Certifications (Earned)
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {CERTS.map((c) => {
                            const earned = certifications.includes(c);
                            return (
                              <span
                                key={c}
                                className={[
                                  "inline-flex items-center rounded-[12px] px-3 py-1 text-xs font-semibold border",
                                  earned
                                    ? "bg-[#00A896]/15 border-[#00A896]/30 text-[#002663]"
                                    : "bg-[#F8F9FA] border-black/10 text-[#002663]/60",
                                ].join(" ")}
                              >
                                {c}
                              </span>
                            );
                          })}
                        </div>

                        {editMode ? (
                          <div className="mt-4 space-y-3">
                            <p className="text-xs text-[#002663]/65 font-semibold">
                              Select certifications earned (prototype):
                            </p>
                            <div className="grid grid-cols-1 gap-2">
                              {CERTS.map((c) => {
                                const checked = certifications.includes(c);
                                return (
                                  <label
                                    key={c}
                                    className="flex items-center gap-2 text-sm text-[#002663] cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={(e) => {
                                        setCertifications((prev) => {
                                          if (e.target.checked) {
                                            return Array.from(new Set([...prev, c]));
                                          }
                                          return prev.filter((x) => x !== c);
                                        });
                                      }}
                                      className="accent-[#F39200]"
                                    />
                                    {c}
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {editMode ? (
                    <ResumeUrlEditor
                      currentResume={resumePath}
                      onSave={async (resumeValue) => {
                        await apiPatch("/profile", { resume_path: resumeValue });
                        await refreshProfile();
                      }}
                      onJumpUpload={() => setActiveTab("resume")}
                    />
                  ) : null}
                </div>
              )}

              {/* Posts & Activities */}
              {activeTab === "posts" && (
                <StudentPostsEditor
                  posts={posts}
                  setPosts={setPosts}
                />
              )}

              {/* Mentorship */}
              {activeTab === "mentorship" && (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <h3 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-xl">
                        Mentorship
                      </h3>
                      <p className="text-sm text-[#002663]/70 mt-1">
                        Mentors you&apos;ve connected with, endorsements/notes, and a quick request button.
                      </p>
                    </div>
                    <div>
                      <Link
                        to="/mentors"
                        className="inline-flex items-center rounded-[12px] bg-[#002663] text-white px-4 py-2.5 text-sm font-semibold hover:brightness-105"
                      >
                        Request Mentor →
                      </Link>
                    </div>
                  </div>

                  {mentorConnections.length === 0 ? (
                    <div className="rounded-[12px] bg-[#F8F9FA] border border-black/5 p-5 text-sm text-[#002663]/70">
                      No mentor connections yet. Go to the Mentor Gallery and use “Request mentor” on a card.
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {mentorConnections.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-[12px] bg-white border border-black/5 p-4 shadow-sm"
                        >
                          <div className="flex items-start gap-3">
                            <img
                              src={m.photo_url || avatarFallback(m.email)}
                              alt=""
                              className="h-[52px] w-[52px] rounded-full object-cover border border-black/5"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-[#002663] truncate">
                                {m.organization || m.email}
                              </p>
                              <p className="text-xs text-[#002663]/60 mt-1">
                                {m.industry || "Industry n/a"}
                              </p>
                            </div>
                          </div>
                          <p className="text-sm text-[#002663]/75 mt-3 leading-relaxed">
                            {m.bio || "Mentor bio will be shown here."}
                          </p>
                          <div className="mt-4">
                            <label className="block text-xs font-medium text-[#002663] mb-1">
                              Your note (prototype)
                            </label>
                            <textarea
                              className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm min-h-[70px]"
                              value={m.note || ""}
                              onChange={(e) => {
                                const v = e.target.value;
                                setMentorConnections((prev) =>
                                  prev.map((x) =>
                                    x.id === m.id ? { ...x, note: v } : x
                                  )
                                );
                              }}
                              placeholder="What you want to achieve with this mentor…"
                            />
                          </div>
                          <p className="text-xs text-[#002663]/55 mt-3">
                            Endorsements from mentors will appear after mentoring begins (prototype placeholder).
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4 sticky top-24">
          <div className="rounded-[12px] bg-white p-5 shadow-md border border-black/5">
            <h3 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-lg">
              Quick Stats
            </h3>

            <div className="mt-4 space-y-3 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wide text-[#002663]/60 font-semibold">
                  GPA
                </p>
                <p className="font-semibold text-[#002663] mt-1">
                  {gpa?.trim() ? gpa : "Optional"}
                </p>
                {editMode ? (
                  <input
                    className="mt-2 w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
                    placeholder="e.g. 3.45"
                    value={gpa}
                    onChange={(e) => setGpa(e.target.value)}
                  />
                ) : null}
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-[#002663]/60 font-semibold">
                  Certifications earned
                </p>
                <p className="font-semibold text-[#002663] mt-1">
                  {certifications.length ? `${certifications.length} selected` : "Add in Resume tab"}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-[#002663]/60 font-semibold">
                  Events attended
                </p>
                <p className="font-semibold text-[#002663] mt-1">
                  {posts.filter((p) => p.type === "event").length || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[12px] bg-white p-5 shadow-md border border-black/5">
            <h3 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-lg">
              Portfolio Links
            </h3>
            <p className="text-sm text-[#002663]/70 mt-1">
              Update to help employers verify your work.
            </p>
            <div className="mt-4 space-y-3">
              {[
                { key: "github", label: "GitHub" },
                { key: "linkedin", label: "LinkedIn" },
                
                { key: "website", label: "Personal site" },
              ].map((l) => {
                const v = (portfolioLinks as any)[l.key] as string;
                return (
                  <div key={l.key}>
                    <p className="text-xs uppercase tracking-wide text-[#002663]/60 font-semibold">
                      {l.label}
                    </p>
                    {v ? (
                      <a
                        href={v}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-[#F39200] font-semibold inline-block mt-1 hover:underline break-all"
                      >
                        {v}
                      </a>
                    ) : (
                      <p className="text-sm text-[#002663]/60 mt-1">
                        Not set
                      </p>
                    )}
                    {editMode ? (
                      <input
                        className="mt-2 w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
                        placeholder={`Paste ${l.label} URL`}
                        value={v}
                        onChange={(e) =>
                          setPortfolioLinks((prev) => ({
                            ...prev,
                            [l.key]: e.target.value,
                          }))
                        }
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-[12px] bg-white p-5 shadow-md border border-black/5">
            <h3 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-lg">
              Badges
            </h3>
            <p className="text-sm text-[#002663]/70 mt-1">
              Future Hub awards .
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {["Workshop Ready", "Hackathon Spark", "Career Fair Attendee"].map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center rounded-[12px] bg-[#F39200]/15 border border-[#F39200]/30 px-3 py-1 text-xs font-semibold text-[#002663]"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function ResumeUrlEditor({
  currentResume,
  onSave,
  onJumpUpload,
}: {
  currentResume: string;
  onSave: (resumeValue: string) => Promise<void>;
  onJumpUpload: () => void;
}) {
  const [value, setValue] = useState(currentResume);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setValue(currentResume);
  }, [currentResume]);

  return (
    <div className="rounded-[12px] bg-[#F8F9FA] border border-black/5 p-4 space-y-3">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="text-sm font-semibold text-[#002663]">
            Resume URL (PDF)
          </p>
          <p className="text-xs text-[#002663]/60 mt-1">
            Paste a direct `*.pdf` URL so the embedded viewer works.
          </p>
        </div>
        <button
          type="button"
          className="rounded-[12px] bg-white border border-black/10 px-3 py-2 text-xs font-semibold text-[#002663] hover:border-[#F39200]/40"
          onClick={onJumpUpload}
        >
          Upload step
        </button>
      </div>
      <input
        className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="https://example.com/resume.pdf"
      />
      <div className="rounded-[12px] bg-white border border-black/10 p-3">
        <p className="text-xs font-semibold text-[#002663]">Or upload a PDF</p>
        <input
          type="file"
          accept="application/pdf"
          className="mt-2 w-full text-sm"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </div>
      <div className="flex gap-3 flex-wrap">
        <button
          type="button"
          disabled={saving}
          className="rounded-[12px] bg-[#002663] text-white px-5 py-2.5 text-sm font-semibold shadow-sm hover:brightness-105 disabled:opacity-60"
          onClick={async () => {
            setSaving(true);
            setMsg(null);
            try {
              if (file) {
                const token = localStorage.getItem("fh_token");
                const headers: Record<string, string> = token
                  ? { Authorization: `Bearer ${token}` }
                  : {};
                const form = new FormData();
                form.append("resume", file);
                const res = await fetch("/api/profile/media", {
                  method: "POST",
                  headers,
                  body: form,
                });
                if (!res.ok) throw new Error(await res.text());
                const data = (await res.json()) as { resume_path: string | null };
                await onSave(data.resume_path || "");
                setFile(null);
                setMsg("Uploaded resume PDF.");
              } else {
                await onSave(value.trim() || "");
                setMsg("Saved resume URL.");
              }
            } catch {
              setMsg("Could not save resume URL.");
            } finally {
              setSaving(false);
            }
          }}
        >
          {file ? "Upload PDF" : "Save Resume URL"}
        </button>
        {msg ? (
          <span className="text-sm font-semibold text-[#00A896]">{msg}</span>
        ) : null}
      </div>
    </div>
  );
}

function StudentPostsEditor({
  posts,
  setPosts,
}: {
  posts: LocalPost[];
  setPosts: (next: LocalPost[]) => void;
}) {
  const [type, setType] = useState<LocalPost["type"]>("project");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [link, setLink] = useState("");
  const [attachmentName, setAttachmentName] = useState("");

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h3 className="font-[family-name:var(--font-heading)] font-bold text-[#002663] text-xl">
            Timeline
          </h3>
          <p className="text-sm text-[#002663]/70 mt-1">
            Projects, research, extracurriculars, and events. Prototype-only storage (local).
          </p>
        </div>
      </div>

      <div className="rounded-[12px] bg-white border border-black/5 p-5 shadow-sm">
        <form
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const newPost: LocalPost = {
              id: `p_${Date.now()}`,
              type,
              title: title.trim(),
              summary: summary.trim(),
              link: link.trim() || undefined,
              attachmentName: attachmentName.trim() || undefined,
              createdAt: new Date().toISOString(),
            };
            if (!newPost.title || !newPost.summary) return;
            setPosts([newPost, ...posts]);
            setTitle("");
            setSummary("");
            setLink("");
            setAttachmentName("");
          }}
        >
          <div>
            <label className="block text-xs font-medium text-[#002663] mb-1">
              Type
            </label>
            <select
              className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm bg-white"
              value={type}
              onChange={(e) => setType(e.target.value as any)}
            >
              <option value="project">Project</option>
              <option value="research">Research</option>
              <option value="extracurricular">Extracurricular</option>
              <option value="event">Event</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#002663] mb-1">
              Title
            </label>
            <input
              className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Built an AI internship project"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#002663] mb-1">
              Summary / Leadership impact
            </label>
            <textarea
              className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm min-h-[90px]"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What you did, how you contributed, and results..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#002663] mb-1">
              Link (optional)
            </label>
            <input
              className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#002663] mb-1">
              Attachment name (optional)
            </label>
            <input
              className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
              value={attachmentName}
              onChange={(e) => setAttachmentName(e.target.value)}
              placeholder="e.g. report.pdf / screenshot.png"
            />
          </div>

          <div className="md:col-span-2 flex items-center gap-3 flex-wrap">
            <button
              type="submit"
              className="rounded-[12px] bg-[#002663] text-white px-5 py-2.5 text-sm font-semibold hover:brightness-105"
            >
              Add to timeline
            </button>
            <p className="text-xs text-[#002663]/60">
              In production we&apos;d store attachments in the backend.
            </p>
          </div>
        </form>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-[12px] bg-[#F8F9FA] border border-black/5 p-5 text-sm text-[#002663]/70">
          No posts yet. Add your first project or activity above.
        </div>
      ) : (
        <ul className="space-y-3">
          {posts.map((p) => (
            <li
              key={p.id}
              className="rounded-[12px] bg-white border border-black/5 p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="min-w-0">
                  <p className="font-semibold text-[#002663]">{p.title}</p>
                  <p className="text-xs text-[#002663]/60 mt-1">
                    {p.type} · {new Date(p.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="inline-flex items-center rounded-[12px] bg-[#F39200]/15 border border-[#F39200]/30 px-3 py-1 text-xs font-semibold text-[#002663]">
                  Employer-ready
                </span>
              </div>
              <p className="text-sm text-[#002663]/75 mt-3 leading-relaxed">
                {p.summary}
              </p>
              {(p.link || p.attachmentName) ? (
                <div className="mt-4 flex flex-wrap gap-3 items-center">
                  {p.link ? (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center rounded-[12px] bg-white border border-black/10 px-3 py-2 text-xs font-semibold text-[#002663] hover:border-[#F39200]/40"
                    >
                      View link
                    </a>
                  ) : null}
                  {p.attachmentName ? (
                    <span className="text-xs text-[#002663]/60 font-semibold">
                      Attachment: {p.attachmentName}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
